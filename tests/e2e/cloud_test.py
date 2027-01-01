"""雲端版的瀏覽器測試：登入、匯入私人內容、兩台裝置同步、離線、衝突、刪除保護、換人登入。
資料庫是本機的 PGlite，跑的是真正的 supabase/migrations（權限規則與 save_record 都是正式的 SQL），
外面由 tests/e2e/mock-supabase.mjs 模擬 Supabase 的登入與 REST 介面，瀏覽器用真正的 supabase-js 連線。
這是電腦上的 Chromium 模擬，不是 iPhone 實機。
用法：python3 tests/e2e/cloud_test.py <V9.0-b1 離線版 HTML> <private 目錄>"""
import json, sys, os, re, time, subprocess, threading, http.server, socketserver, functools, tempfile, glob, urllib.request, urllib.parse, hashlib, base64
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OFFLINE, PRIV = sys.argv[1], sys.argv[2]
PORT = 54329
MOCK = f'http://127.0.0.1:{PORT}'
res = []
def ck(name, cond, info=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  → ' + str(info)[:400])); sys.stdout.flush()

env = dict(os.environ, SUPABASE_URL=MOCK, SUPABASE_PUBLISHABLE_KEY='sb_publishable_test')
subprocess.run(['node', 'scripts/build.mjs'], cwd=ROOT, env=env, check=True, stdout=subprocess.DEVNULL)
mock = subprocess.Popen(['node', 'tests/e2e/mock-supabase.mjs', str(PORT)], cwd=ROOT, stdout=subprocess.PIPE, text=True)
assert 'ready' in mock.stdout.readline()
def api(path, body=None):
    req = urllib.request.Request(MOCK + path, data=json.dumps(body or {}).encode(), headers={'content-type': 'application/json'}, method='POST')
    return json.loads(urllib.request.urlopen(req).read() or 'null')
def sql(q, *p): return api('/__test/sql', {'sql': q, 'params': list(p)})

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.join(ROOT, 'dist'))); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'
priv_code = {os.path.basename(f)[:-3]: open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(PRIV, 'statements', '*.js'))}
# 匯入舊版離線檔時拿到的是「原始」內容；之後在資料庫裡更正過的段落，原始版本放在 private/legacy-orig/
for f in glob.glob(os.path.join(PRIV, 'legacy-orig', '*.js')): priv_code[os.path.basename(f)[:-3]] = open(f, encoding='utf-8').read()
# 舊版離線檔裡只有位置表列出的段落；之後才新增的選用段落（例如 SOUL_BOOK2）不在匯入範圍內
_lay = json.load(open(os.path.join(ROOT, 'src/app/private-layout.json'), encoding='utf-8'))['at']
priv_code = {k: v for k, v in priv_code.items() if k in _lay}
priv_tok = json.load(open(os.path.join(PRIV, 'tokens.json'), encoding='utf-8'))

try:
  with sync_playwright() as pw:
    br = pw.chromium.launch()
    def newpage(w=390, h=844):
        ctx = br.new_context(viewport={'width': w, 'height': h})
        p = ctx.new_page(); p._errs = []; p.on('pageerror', lambda e: p._errs.append(str(e)))
        p.set_default_timeout(30000)
        return ctx, p
    def login(p, email, pw):
        p.goto(BASE); p.wait_for_selector('#jzLogin')
        p.fill('#jzEmail', email); p.fill('#jzPw', pw); p.click('#jzLogin button[type=submit]')
    def loaded(p): p.wait_for_function('window.JZ_CLOUD && window.JZ_CLOUD.loaded === true', timeout=90000)
    def sync(p): return p.evaluate('JZSync.run().then(()=>JZSync.status())')
    def text(p): return p.inner_text('#jzSyncTxt')
    def mut(p, js): return p.evaluate('(()=>{' + js + '; return saveState("測試");})()')

    # ===== 一、登入與第一次匯入 =====
    ctx, p = newpage(); ctx.route('**/config.js', lambda r, q: r.fulfill(status=200, body='window.JZ_CONFIG={};', headers={'content-type': 'text/javascript'}))
    p.goto(BASE); p.wait_for_function("document.body.innerText.includes('還沒有設定資料庫')")
    ck('C1 沒有設定資料庫時清楚說明', True); ctx.close()

    sql("update profiles set is_admin=false where person='zi'")
    ctxZ, pz = newpage(); login(pz, 'zi@example.com', 'zi-pass')
    pz.wait_for_function("document.body.innerText.includes('私人內容還沒匯入')")
    ck('N1 非管理員、還沒匯入：請管理員先匯入，沒有匯入按鈕', pz.query_selector('#jzFile') is None)

    ctxJ, pj = newpage(); pj.goto(BASE); pj.wait_for_selector('#jzLogin')
    ck('L1 打開網址先看到登入畫面', pj.is_visible('#jzEmail') and pj.is_visible('#jzPw'))
    ck('L2 登入前沒有任何私人內容', pj.evaluate("typeof DATA==='undefined' && typeof ASTRO_LAYER==='undefined'"))
    pj.fill('#jzEmail', 'jun@example.com'); pj.fill('#jzPw', 'nope'); pj.click('#jzLogin button[type=submit]'); pj.wait_for_selector('.jz-err')
    ck('L3 密碼錯誤：顯示「Email 或密碼不正確」', 'Email 或密碼不正確' in pj.inner_text('.jz-err'))
    pj.fill('#jzEmail', 'jun@example.com'); pj.fill('#jzPw', 'jun-pass'); pj.click('#jzLogin button[type=submit]')
    pj.wait_for_selector('#jzFile', state='attached')
    ck('L4 管理員第一次登入：看到「匯入私人內容」', '匯入私人內容' in pj.inner_text('#jzBoot'))
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.html'); tmp.write(b'<html>not it</html>'); tmp.close()
    pj.set_input_files('#jzFile', tmp.name); pj.wait_for_selector('.jz-err')
    ck('I1 選錯檔案：說明要選哪個檔案', 'JunDa_ZiDa_INDIA_2027_V9.0_b1.html' in pj.inner_text('.jz-err'))
    pj.set_input_files('#jzFile', OFFLINE); loaded(pj); sync(pj)
    rows = sql("select r.collection, r.record_key, r.data->>'t' t, s.slug from records r join spaces s on s.id=r.space_id where collection in ('content:code','content:token')")
    codes = {r['record_key']: r['t'] for r in rows if r['collection'] == 'content:code'}; toks = {r['record_key']: r['t'] for r in rows if r['collection'] == 'content:token'}
    ck('I2 私人內容全部存進共同空間（%d 段、%d 個字串），內容逐字相同' % (len(codes), len(toks)), codes == priv_code and toks == priv_tok and all(r['slug'] == 'shared' for r in rows))
    ck('A1 App 正常執行（V9.0-b1）', pj.evaluate("APP_VERSION") == 'V9.0-b1', pj._errs[:2])
    ck('A2 私人內容已載入', pj.evaluate("typeof DATA==='object' && !!DATA.tripInfo && typeof ASTRO_LAYER==='object'"))
    full = re.sub(r'<script>var V85_EMB=[\s\S]*?</script>\n', '', open(OFFLINE, encoding='utf-8').read(), count=1)
    legacy_js = full[full.index('>', full.index('<script')) + 1: full.rindex('</script>')]
    got = pj.evaluate("[...document.body.querySelectorAll('script')].filter(s=>!s.src).map(s=>s.textContent).sort((a,b)=>b.length-a.length)[0]")
    # 公開程式之後會持續更新，所以不再要求整份和舊版相同；改為確認每一段私人內容都逐字放回去了
    miss = [k for k, v in priv_code.items() if v not in got] + [k for k, v in priv_tok.items() if v not in got]
    ck('A3 組回的 App 含有全部私人內容（%d 段＋%d 個字串，逐字）' % (len(priv_code), len(priv_tok)), not miss and len(got) > 0.9 * len(legacy_js), miss[:5])
    pj.wait_for_function("document.getElementById('jzSyncTxt').textContent.includes('已同步')", timeout=20000)
    ck('A4 同步狀態列：顯示登入者與狀態', pj.is_visible('#jzSync') and '均大' in pj.inner_text('#jzSync') and '已同步' in text(pj), pj.inner_text('#jzSync'))
    ck('A5 均大第一次開啟：這台裝置的資料上傳到雲端', sql("select count(*)::int n from records where collection like 'st:%'")[0]['n'] > 20)
    ck('A6 沒有程式錯誤', not pj._errs, pj._errs[:3])
    api('/__test/calls', {'reset': True}); pj.reload(); loaded(pj); sync(pj)
    c = api('/__test/calls')
    ck('R1 重新整理後保持登入、直接載入，不會再匯入一次', pj.evaluate('APP_VERSION') == 'V9.0-b1' and 'save_record' not in c, c)
    pz.click('[data-act=retry]'); loaded(pz); sync(pz)
    ck('N2 均大匯入後，姿大按「再試一次」就進入', pz.evaluate('APP_VERSION') == 'V9.0-b1' and '姿大' in pz.inner_text('#jzSync'))
    sql("update profiles set is_admin=true where person='zi'")
    ctxX, px = newpage(); login(px, 'x@example.com', 'x-pass'); px.wait_for_function("document.body.innerText.includes('還沒有加入旅行')")
    ck('X1 有帳號但不在旅行空間：不載入 App', px.evaluate("typeof DATA==='undefined'")); ctxX.close()

    # ===== 二、兩台裝置同步 =====
    seed_n = lambda p: p.evaluate("STATE.expenses.filter(x=>x.id==='seed-flight-eva-2027').length")
    ck('S0 姿大的新裝置：先下載雲端資料，預設機票不會重複', seed_n(pz) == 1 and sql("select count(*)::int n from conflicts")[0]['n'] == 0)
    mut(pj, "STATE.expenses.push({id:'t-lunch',date:'2027-02-24',city:'德里',name:'測試午餐',cat:'餐飲',cur:'INR',amount:500,twd:190,payer:'jun',paid:true})")
    st = sync(pj)
    ck('S1 均大新增花費：上傳到共同空間', len(sql("select 1 from records r join spaces s on s.id=r.space_id where s.slug='shared' and collection='st:expenses' and record_key='t-lunch'")) == 1 and '已同步' in st['short'], st)
    pz.evaluate("window.__rr=0; const o=rerenderCurrent; window.rerenderCurrent=function(){ window.__rr++; return o.apply(this,arguments); }")
    sync(pz); pz.wait_for_timeout(500)
    ck('S2 姿大同步後看到均大新增的花費', pz.evaluate("STATE.expenses.some(x=>x.id==='t-lunch' && x.twd===190)"))
    pz.evaluate("render('budget')")
    ck('S3 花費頁面顯示這筆', '測試午餐' in pz.inner_text('#v-budget'))
    ck('S4 收到新資料後自動更新畫面', pz.evaluate('window.__rr') >= 1)
    ck('S5 收到的資料也存在姿大這台裝置', 't-lunch' in pz.evaluate("localStorage.getItem('ella-india-2027-v1')"))
    # 私人與共同
    mut(pj, "STATE.flowJournal.jun.d01='均大的私人流日'; STATE.flowJournal.shared.d01='兩人共同的流日'"); sync(pj); sync(pz)
    ck('P1 均大的私人日誌：只存在均大的私人空間', sql("select s.slug from records r join spaces s on s.id=r.space_id where collection='st:flow_journal' and data->>'v'='均大的私人流日'") == [{'slug': 'jun'}])
    ck('P2 姿大的裝置收不到均大的私人日誌', pz.evaluate("!((STATE.flowJournal||{}).jun||{}).d01"))
    ck('P3 共同流日：姿大收得到', pz.evaluate("((STATE.flowJournal||{}).shared||{}).d01") == '兩人共同的流日')
    leak = pz.evaluate("JZ_CLOUD.sb.from('records').select('record_key').eq('collection','st:flow_journal').then(r=>(r.data||[]).length)")
    ck('P4 姿大直接查資料庫也讀不到均大的私人日誌', leak == 1, leak)
    mut(pz, "STATE.flowJournal.zi=STATE.flowJournal.zi||{}; STATE.flowJournal.zi.d02='姿大的私人流日'"); sync(pz); sync(pj)
    ck('P5 姿大的私人日誌：只在姿大的空間，均大收不到', sql("select s.slug from records r join spaces s on s.id=r.space_id where data->>'v'='姿大的私人流日'") == [{'slug': 'zi'}] and pj.evaluate("!((STATE.flowJournal||{}).zi||{}).d02"))
    # 離線、衝突
    ctxJ.set_offline(True); ctxZ.set_offline(True)
    mut(pj, "STATE.notes.d03='均大離線時寫的'"); mut(pz, "STATE.notes.d03='姿大離線時寫的'")
    pj.wait_for_timeout(2500)
    ck('O1 離線時狀態列顯示「離線・待同步」，不會顯示已同步', '離線' in text(pj) and '已同步' not in text(pj), text(pj))
    ck('O2 離線時修改照常存在這台裝置', '均大離線時寫的' in pj.evaluate("localStorage.getItem('ella-india-2027-v1')"))
    ctxJ.set_offline(False); sync(pj)
    ctxZ.set_offline(False); st = sync(pz)
    ck('K1 兩台裝置離線都改了同一則筆記：顯示「需合併」', '需合併 1' in st['short'] and '需合併' in text(pz), st)
    ck('K2 雲端維持先上傳的版本，不被覆蓋', sql("select data->>'v' v from records where collection='st:notes' and record_key='d03'")[0]['v'] == '均大離線時寫的')
    ck('K3 姿大的版本保留在這台裝置，也登記在雲端衝突區', pz.evaluate("STATE.notes.d03") == '姿大離線時寫的' and sql("select count(*)::int n from conflicts where resolved_at is null and local_data->>'v'='姿大離線時寫的'")[0]['n'] == 1)
    pz.click('#jzSyncBtn'); pz.wait_for_selector('#jzSyncPanel .jz-cf')
    panel = pz.inner_text('#jzSyncPanel')
    ck('K4 合併畫面並排顯示兩個版本、修改人', '均大離線時寫的' in panel and '姿大離線時寫的' in panel and '這台裝置的版本' in panel and '雲端的版本（均大' in panel, panel[:300])
    pz.screenshot(path='/tmp/jz_conflict.png')
    pz.click('#jzSyncPanel [data-jz=both]'); pz.wait_for_function("!document.querySelector('#jzSyncPanel .jz-cf')")
    v = sql("select data->>'v' v from records where collection='st:notes' and record_key='d03'")[0]['v']
    ck('K5 選「兩個都保留」：兩段文字都在雲端', '均大離線時寫的' in v and '姿大離線時寫的' in v, v)
    sync(pj)
    ck('K6 均大同步後也看到兩段文字', '姿大離線時寫的' in pj.evaluate("STATE.notes.d03"))
    pz.click('#jzSyncPanel [data-jz=close]')
    # 自動合併
    ctxJ.set_offline(True); ctxZ.set_offline(True)
    mut(pj, "STATE.hotelStatus.h1=Object.assign({},STATE.hotelStatus.h1,{paid:true})"); mut(pz, "STATE.hotelStatus.h1=Object.assign({},STATE.hotelStatus.h1,{booking:'待補'})")
    ctxJ.set_offline(False); ctxZ.set_offline(False); sync(pj); sync(pz); sync(pj)
    hj, hz = pj.evaluate("STATE.hotelStatus.h1"), pz.evaluate("STATE.hotelStatus.h1")
    ck('M1 兩人改同一間住宿的不同欄位：自動合併，不用選', hj.get('paid') is True and hj.get('booking') == '待補' and hz == hj and sql("select count(*)::int n from conflicts where resolved_at is null")[0]['n'] == 0, (hj, hz))
    # 下載途中在這台裝置修改：不能被雲端的舊版本蓋掉
    mut(pz, "STATE.notes.d09='姿大先寫的'"); sync(pz); sync(pj)
    mut(pz, "STATE.notes.d09='姿大又改了'"); sync(pz)
    api('/__test/delay', {'ms': 1500, 'n': 2})
    pj.evaluate("(() => { window.__run = JZSync.run(); return 0; })()"); pj.wait_for_timeout(500)
    mut(pj, "STATE.notes.d09='均大在下載途中改的'")
    pj.evaluate("window.__run.then(()=>0)"); pj.wait_for_timeout(300); api('/__test/delay', {'ms': 0, 'n': 0}); sync(pj)
    keep = pj.evaluate("STATE.notes.d09")
    cf9 = sql("select count(*)::int n from conflicts where resolved_at is null and local_data->>'v'='均大在下載途中改的'")[0]['n']
    cloud9 = sql("select data->>'v' v from records where collection='st:notes' and record_key='d09'")[0]['v']
    ck('M1b 下載途中剛改的內容不會被雲端蓋掉：這台裝置保留，並登記成需要合併', keep == '均大在下載途中改的' and (cf9 == 1 or cloud9 == '均大在下載途中改的'), (keep, cf9, cloud9))
    if cf9:
        pj.click('#jzSyncBtn'); pj.wait_for_selector('#jzSyncPanel .jz-cf'); pj.click('#jzSyncPanel [data-jz=both]')
        pj.wait_for_function("!document.querySelector('#jzSyncPanel .jz-cf')"); pj.click('#jzSyncPanel [data-jz=close]'); sync(pz)
    # 離線新增 50 筆
    ctxZ.set_offline(True)
    pz.evaluate("for(let i=0;i<50;i++){ STATE.expenses.push({id:'off-'+i,name:'離線第'+i+'筆',twd:i+1,paid:true}); saveState(''); }")
    ctxZ.set_offline(False); sync(pz); sync(pj)
    n = sql("select count(*)::int n, count(distinct record_key)::int d from records where collection='st:expenses' and record_key like 'off-%'")[0]
    ck('M2 離線新增 50 筆：恢復網路後全部上傳，沒有重複、沒有遺漏', n['n'] == 50 and n['d'] == 50, n)
    ck('M3 均大也收到這 50 筆', pj.evaluate("STATE.expenses.filter(x=>/^off-/.test(x.id)).length") == 50)
    # 上傳失敗、回應遺失
    api('/__test/fail', {'fn': 'save_records', 'n': 1, 'mode': 'before'})
    mut(pj, "STATE.notes.d04='上傳失敗測試'"); st = sync(pj)
    ck('F1 上傳失敗：顯示「同步失敗」，不顯示已同步', '同步失敗' in st['short'] and '已同步' not in text(pj), st)
    ck('F2 上傳失敗時資料仍在這台裝置', '上傳失敗測試' in pj.evaluate("localStorage.getItem('ella-india-2027-v1')"))
    st = sync(pj)
    ck('F3 重試後上傳成功', '已同步' in st['short'] and len(sql("select 1 from records where record_key='d04' and data->>'v'='上傳失敗測試'")) == 1, st)
    api('/__test/fail', {'fn': 'save_records', 'n': 1, 'mode': 'after'})
    mut(pj, "STATE.expenses.push({id:'t-dup',name:'重送測試',twd:5})"); sync(pj); st = sync(pj)
    ck('F4 回應遺失後重送：雲端只存一筆、版本 1', sql("select count(*)::int n, max(version) v from records where record_key='t-dup'")[0] == {'n': 1, 'v': 1} and '已同步' in st['short'], sql("select version from records where record_key='t-dup'"))
    # 刪除
    mut(pj, "STATE.expenses=STATE.expenses.filter(x=>x.id!=='t-lunch')"); sync(pj); sync(pz)
    r = sql("select deleted_at is not null d, data->'v'->>'name' n from records where record_key='t-lunch'")[0]
    ck('D1 刪除一筆：雲端只加刪除標記，內容保留可復原', r == {'d': True, 'n': '測試午餐'}, r)
    ck('D2 姿大同步後這筆也消失', pz.evaluate("!STATE.expenses.some(x=>x.id==='t-lunch')"))
    mut(pj, "STATE.expenses=STATE.expenses.filter(x=>!/^off-/.test(x.id))"); st = sync(pj)
    ck('D3 一次刪除 50 筆：先暫停，請你確認', '刪除待確認' in st['short'] and sql("select count(*)::int n from records where record_key like 'off-%' and deleted_at is null")[0]['n'] == 50, st)
    pj.click('#jzSyncBtn'); pj.wait_for_selector('#jzSyncPanel [data-jz=delno]'); pj.click('#jzSyncPanel [data-jz=delno]')
    pj.wait_for_function("STATE.expenses.filter(x=>/^off-/.test(x.id)).length===50"); pj.wait_for_timeout(800)
    ck('D4 選「不要刪」：50 筆從雲端拿回來', pj.evaluate("STATE.expenses.filter(x=>/^off-/.test(x.id)).length") == 50 and '已同步' in sync(pj)['short'])
    pj.click('#jzSyncPanel [data-jz=close]')
    # ===== 三、照片 =====
    pj.evaluate("render('home')"); pj.wait_for_timeout(1500)
    imgs = pj.evaluate("[...document.querySelectorAll('img[data-v85img]')].map(i=>({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0}))")
    ck('B1 內建景點照片：新網址載得到（不必內嵌在檔案裡）', len(imgs) > 0 and all(x['src'].startswith('photos/') for x in imgs) and any(x['ok'] for x in imgs), imgs[:3])
    r = urllib.request.urlopen(BASE + 'photos/india-gate.webp')
    ck('B2 104 張內建照片都放上網站，附來源與授權', r.status == 200 and len([f for f in os.listdir(os.path.join(ROOT, 'dist/photos')) if f.endswith('.webp')]) == 104 and os.path.exists(os.path.join(ROOT, 'dist/photos/CREDITS.md')))
    mk = "(()=>{ const c=document.createElement('canvas'); c.width=64; c.height=48; const x=c.getContext('2d'); x.fillStyle='%s'; x.fillRect(0,0,64,48); return c.toDataURL('image/jpeg',0.9); })()"
    pj.evaluate("(d)=>mediaSave({id:'m-test1',title:'測試照片 恆河',author:'均大／姿大',src:'',license:MEDIA_LICENSES[0],date:'2027-03-05',site:'',note:'',data:d,w:64,h:48,created:new Date().toISOString()})", pj.evaluate(mk % '#c33'))
    m = pj.evaluate('JZSync.media()')
    fr = sql("select f.kind, f.size, f.sha256, f.path, s.slug from files f join spaces s on s.id=f.space_id where f.linked_key='m-test1'")
    blobs = api('/__test/blobs')
    ck('P1 均大加的照片上傳到共同的私人雲端（檔案＋說明）', len(fr) == 1 and fr[0]['kind'] == 'photo' and fr[0]['slug'] == 'shared' and any(b.endswith(fr[0]['path']) for b in blobs) and len(sql("select 1 from records where collection='media:photo' and record_key='m-test1' and deleted_at is null")) == 1 and m['fails'] == 0, (fr, m))
    ck('P2 照片說明不含圖片本體，只記檔案位置與檢查碼', 'data' not in sql("select data->'v' v from records where record_key='m-test1'")[0]['v'] and len(fr[0]['sha256']) == 64)
    pz.evaluate('JZSync.media()')
    got = pz.evaluate("(()=>{ const x=(mediaCache||[]).find(m=>m.id==='m-test1'); return x?{t:x.title,d:x.data.slice(0,23),n:x.data.length}:null; })()")
    ck('P3 姿大的手機自動下載這張照片', got is not None and got['t'] == '測試照片 恆河' and got['d'].startswith('data:image/jpeg;base64'), got)
    pz.evaluate("render('sub',{sub:'media'})")
    ck('P4 姿大的「我的旅行照片」顯示這張', '測試照片 恆河' in pz.evaluate("document.getElementById('v-sub').textContent"))
    ck('P5 下載的照片也存在姿大這台手機（離線也看得到）', pz.evaluate("mediaTx('readonly',st=>st.get('m-test1')).then(x=>!!(x&&x.data))"))
    before = len(api('/__test/blobs')); pj.evaluate('JZSync.media()'); pz.evaluate('JZSync.media()')
    ck('P6 再同步一次：不會多傳一份', len(api('/__test/blobs')) == before and sql("select count(*)::int n from files")[0]['n'] == 1)
    pj.evaluate("(ds)=>Promise.all(ds.map((d,i)=>mediaSave({id:'m-old'+i,title:'舊網站的照片 '+i,author:'均大／姿大',license:MEDIA_LICENSES[0],date:'',site:'',data:d,created:new Date().toISOString()})))", [pj.evaluate(mk % c) for c in ('#139', '#391', '#913', '#3a3', '#a3a')])
    m = pj.evaluate('JZSync.media()'); pz.evaluate('JZSync.media()')
    ck('P7 一次加入 5 張（像匯入舊網站的備份）：全部上傳，姿大也全部收到', sql("select count(*)::int n from records where collection='media:photo' and record_key like 'm-old%'")[0]['n'] == 5 and pz.evaluate("(mediaCache||[]).filter(x=>/^m-old/.test(x.id)).length") == 5, m)
    api('/__test/fail', {'fn': 'storage', 'n': 1})
    pj.evaluate("(d)=>mediaSave({id:'m-fail',title:'上傳失敗測試',license:MEDIA_LICENSES[0],data:d,created:new Date().toISOString()})", pj.evaluate(mk % '#555'))
    m = pj.evaluate('JZSync.media()')
    ck('P8 照片上傳失敗：顯示「照片同步失敗」，照片仍在這台手機', m['fails'] == 1 and '照片同步失敗' in text(pj) and pj.evaluate("(mediaCache||[]).some(x=>x.id==='m-fail')"), (m, text(pj)))
    m = pj.evaluate('JZSync.media()')
    ck('P9 重試後上傳成功', m['fails'] == 0 and len(sql("select 1 from records where record_key='m-fail'")) == 1, m)
    pz.evaluate("mediaRemove('m-test1')"); pz.evaluate('JZSync.media()')
    r = sql("select r.deleted_at is not null rd, f.deleted_at is not null fd, f.path from records r join files f on f.linked_key=r.record_key where r.record_key='m-test1'")[0]
    ck('P10 姿大刪除照片：雲端只加刪除標記，檔案保留可復原', r['rd'] and r['fd'] and any(b.endswith(r['path']) for b in api('/__test/blobs')), r)
    pj.evaluate('JZSync.media()')
    ck('P11 均大同步後這張也移除', pj.evaluate("!(mediaCache||[]).some(x=>x.id==='m-test1')"))
    ck('P12 只有照片上傳，沒有任何文件或證件', all('/' in b and b.split('/')[-1].startswith('m-') for b in api('/__test/blobs')))
    # 第二台均大裝置、換人登入
    ctx2, p2 = newpage(); login(p2, 'jun@example.com', 'jun-pass'); loaded(p2); sync(p2)
    ck('E1 均大的第二台裝置：一打開就有全部資料（含私人日誌）', p2.evaluate("STATE.expenses.filter(x=>/^off-/.test(x.id)).length===50 && STATE.flowJournal.jun.d01==='均大的私人流日' && STATE.notes.d03.includes('姿大離線時寫的')"))
    p2.evaluate('JZSync.media()')
    ck('E1b 均大的第二台裝置：照片也自動下載', p2.evaluate("(mediaCache||[]).filter(x=>/^m-old|^m-fail/.test(x.id)).length") == 6 and p2.evaluate("!(mediaCache||[]).some(x=>x.id==='m-test1')"))
    ck('E2 新裝置不會製造衝突或重複', sql("select count(*)::int n from conflicts where resolved_at is null")[0]['n'] == 0 and seed_n(p2) == 1)
    ck('E3 新裝置的人物預設為登入者', p2.evaluate("STATE.whoV81") == 'jun')
    p2.click('#jzLogout'); p2.wait_for_selector('#jzLogin')
    ck('E3b 登出後回到登入畫面，登入資料已清除', p2.evaluate("localStorage.getItem('jz-auth')") is None)
    p2.fill('#jzEmail', 'zi@example.com'); p2.fill('#jzPw', 'zi-pass'); p2.click('#jzLogin button[type=submit]'); loaded(p2); sync(p2)
    ck('E4 同一台裝置換姿大登入：看不到均大的私人日誌', p2.evaluate("!((STATE.flowJournal||{}).jun||{}).d01") and p2.evaluate("STATE.flowJournal.zi.d02") == '姿大的私人流日')
    ck('E5 均大在這台裝置的資料另存，沒有刪除', p2.evaluate("!!localStorage.getItem('ella-india-2027-v1@'+JSON.parse(atob(JSON.parse(localStorage.getItem('jz-auth')).access_token.split('.')[1])).sub)") is False and p2.evaluate("Object.keys(localStorage).some(k=>k.startsWith('ella-india-2027-v1@'))"))
    p2.click('#jzLogout'); p2.wait_for_selector('#jzLogin')
    p2.fill('#jzEmail', 'jun@example.com'); p2.fill('#jzPw', 'jun-pass'); p2.click('#jzLogin button[type=submit]'); loaded(p2)
    ck('E6 換回均大：均大的私人日誌回來了', p2.evaluate("STATE.flowJournal.jun.d01") == '均大的私人流日')
    # 資料安全中心、畫面
    pj.evaluate("document.getElementById('v80SaveBadge').click()"); pj.wait_for_timeout(500)
    ck('U1 資料安全中心改成顯示帳號同步狀態', '雲端同步（帳號登入）' in pj.inner_text('body') and '需用 Artifact 連結' not in pj.inner_text('#v80CloudCard'))
    ck('U2 雲端狀態只顯示一次（標題列的「已儲存」隱藏，同步列顯示「已同步」）', not pj.is_visible('#v80SaveBadge') and '已同步' in pj.inner_text('#jzSync'))
    ck('U4 首頁倒數和行前準備中心用同一個日期（出發前＝台灣日期）', pj.evaluate("todayIndia()===pToday() && todayIndia()===new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Taipei'})"))
    # 首頁快速按鈕
    pj.click('nav button[data-go="home"]'); pj.wait_for_timeout(400)
    ck('Q6 首頁第一屏（390×844）就看得到四大入口，資料安全列平常在工具箱下面', pj.evaluate("(()=>{scrollTo(0,0); const m=document.querySelector('#v-home .u83-m4'); const s=document.getElementById('v80Safe_home'); return !!m && m.getBoundingClientRect().top < 700 && !!s && s.getBoundingClientRect().top > m.getBoundingClientRect().top;})()"))
    pj.evaluate("setTab('sub',{sub:'astroverify'})"); pj.wait_for_timeout(1200)
    live = pj.evaluate("[...document.querySelectorAll('.v93-live li')].map(li=>li.className)")
    ck('V1 星盤資料驗證中心：重算全部相符、即時檢查（星盤圖＝相位表＝每日文章）全部通過', '全部相符' in pj.inner_text('#v-sub') and len(live) >= 7 and all(c == 'ok' for c in live), live)
    ck('V2 姿大本命盤不再畫出月亮對分金星（5.76°，超過對分 5°）', pj.evaluate("!alNatalAspects('zi',0).some(a=>[a.ka,a.kb].sort().join()===['月亮','金星'].sort().join())") and pj.evaluate("aspectsBetween({a:0},{b:185.76}).length===0"))
    pj.evaluate("STATE.flowReadV81='brief'; setTab('sub',{sub:'flow'})"); pj.wait_for_timeout(1200)
    ck('V3 每日流日最下面有「今日星盤依據」（正式資料）', pj.evaluate("!!document.getElementById('v93Day') && /角距/.test(document.getElementById('v93Day').textContent)"))
    ck('B1 靈魂專書新章還沒放進資料庫時：App 照常開啟，章數維持原本的 11 章', pj.evaluate("v81BChapters('jun').length") == 11)
    sh_id = sql("select id from spaces where slug='shared'")[0]['id']; jun_id = sql("select id from auth.users where email='jun@example.com'")[0]['id']
    for _k in ('SOUL_BOOK2.101', 'SOUL_BOOK3.102', 'SOUL_BOOK4.103', 'SOUL_BOOK5.104'):
        sql("insert into records (space_id,collection,record_key,data,updated_by) values ($1,'content:code',$4,$2::jsonb,$3)", sh_id, json.dumps({'t': open(os.path.join(PRIV, 'statements', _k + '.js'), encoding='utf-8').read()}), jun_id, _k)
    pj.reload(); loaded(pj); pj.wait_for_timeout(800)
    ck('B2 新章放進資料庫後重新開啟：均大 36、姿大 36、共同 19 章（V11.6 多了「兩個人一起旅行」），共 91 章', pj.evaluate("[v81BChapters('jun').length, v81BChapters('zi').length, v81BChapters('syn').length]") == [36, 36, 19])
    ck('B3 新章每章都有星盤依據與生命實踐', pj.evaluate("v81BChapters('zi').slice(11).concat(v81BChapters('syn').filter(c=>/^s\\d+$/.test(c.id))).every(c=>c.basis.length>=2 && /晨間/.test(c.paras.join('')) && /晚間/.test(c.paras.join('')))"))
    pj.click('nav button[data-go="home"]'); pj.wait_for_timeout(400)
    QL = "[...document.querySelectorAll('#v-home .v98-t b')].map(b=>b.textContent.trim())"
    phases = {}
    for m in ('before', 'during', 'goa', 'after'):
        pj.evaluate("STATE.homeModeV80='" + m + "'; render('home')"); pj.wait_for_timeout(250); phases[m] = pj.evaluate(QL)
    ck('Q1 四格快捷依旅行階段切換', phases == {'before': ['待辦事項', '預訂管理', '快速記帳', '旅行預習'], 'during': ['下一站導航', '電子票券', '快速記帳', '旅行翻譯'], 'goa': ['今日能量', '靈魂之書', '旅行相簿', '生命日誌'], 'after': ['旅行相簿', '最終分帳', '智慧收藏', '生命紀念冊']}, phases)
    main4 = pj.evaluate("[...document.querySelectorAll('#v-home .u83-m4 h3')].map(h=>h.textContent.trim())")
    ck('Q2 四格不含緊急與拍照，也不和下方四大入口同名', all(not set(v) & {'緊急', '拍照'} | (set(v) & set(main4)) for v in phases.values()), main4)
    def tile(m, label):
        pj.click('nav button[data-go="home"]'); pj.evaluate("STATE.homeModeV80='" + m + "'; render('home')"); pj.wait_for_timeout(200)
        pj.locator('#v-home .v98-t', has=pj.locator('b', has_text=label)).first.click(); pj.wait_for_timeout(450)
        return pj.evaluate("({v:document.querySelector('.view.active').id, sub:(typeof currentSub2!=='undefined'?currentSub2:''), lv:(typeof v74View!=='undefined'?v74View:''), as:(typeof astroSub!=='undefined'?astroSub:''), t:(document.querySelector('.view.active')||{}).innerText.slice(0,200), split:(()=>{const h=[...document.querySelectorAll('#v-sub h3')].find(x=>x.textContent.trim()==='雙人分帳'); if(!h) return false; const r=h.getBoundingClientRect(); return r.top>-5 && r.top<innerHeight;})()})")
    goes = {}
    for m, label, ok in (('before', '待辦事項', lambda r: '行前準備' in r['t']), ('before', '預訂管理', lambda r: '預訂' in r['t']),
                         ('before', '旅行預習', lambda r: r['lv'] == 'today'), ('during', '電子票券', lambda r: '票券' in r['t'] or '文件' in r['t']),
                         ('during', '旅行翻譯', lambda r: '翻譯' in r['t']), ('goa', '今日能量', lambda r: r['v'] == 'v-sub' and '流日' in r['t']),
                         ('goa', '靈魂之書', lambda r: r['sub'] == 'astro' and '均大的靈魂使用說明書' in r['t']), ('goa', '旅行相簿', lambda r: '相簿' in r['t'] or '照片' in r['t']),
                         ('goa', '生命日誌', lambda r: '日誌' in r['t']), ('after', '最終分帳', lambda r: r['sub'] == 'settle' and '最終結算' in r['t'] and '結算結果' in r['t']),
                         ('after', '智慧收藏', lambda r: r['lv'] == 'v81:fav'), ('after', '生命紀念冊', lambda r: r['sub'] == 'memorial')):
        r = tile(m, label); goes[label] = bool(ok(r))
    pj.click('nav button[data-go="home"]'); pj.evaluate("STATE.homeModeV80='before'; render('home')"); pj.wait_for_timeout(200)
    pj.click('#v-home .v98-t[data-v81quick="expense"]'); pj.wait_for_timeout(600)
    goes['快速記帳'] = pj.evaluate("(()=>{const f=[...document.querySelectorAll('#v-sub input,#v-sub button')].find(e=>/記一筆/.test(e.textContent||'')); return !!f && f.getBoundingClientRect().top < innerHeight;})()")
    ck('Q3 每一格都打開原本就有的頁面（共 13 種）', all(goes.values()), goes)
    pj.click('#v98Sos'); pj.wait_for_timeout(400)
    sos1 = '緊急' in pj.inner_text('#v-sub'); pj.evaluate("setTab('itin')"); pj.wait_for_timeout(300); pj.click('#v98Sos'); pj.wait_for_timeout(400)
    ck('Q4 標題列的 SOS 在任何頁面都能一鍵打開緊急求助', sos1 and '緊急' in pj.inner_text('#v-sub'))
    pj.evaluate("setTab('itin')"); pj.wait_for_timeout(300)
    with pj.expect_file_chooser(timeout=3000) as fc: pj.click('#v-itin [data-v98photo]')
    pj.click('nav button[data-go="home"]'); pj.evaluate("STATE.homeModeV80='auto'; render('home')"); pj.wait_for_timeout(300)
    with pj.expect_file_chooser(timeout=3000) as fc2: pj.click('#v-home .v81h-tool[data-v81quick="photo"]')
    ck('Q5 拍照保留在旅行工具箱，並加到今日探險的現場快速列', fc.value is not None and fc2.value is not None)
    pj.click('[data-v98act="edit"]'); pj.wait_for_selector('#v98Ed'); pj.check('input[name="v98m"][value="custom"]')
    for i, k in enumerate(('photo', 'weather', 'expense', 'phrase')): pj.select_option('[data-v98slot="%d"]' % i, k)
    pj.click('[data-v98act="save"]'); pj.wait_for_timeout(400); sync(pj)
    mine = pj.evaluate(QL); pz.evaluate("render('home')"); pz.wait_for_timeout(300); other = pz.evaluate(QL)
    rec = sql("select data from records where collection='st:quick_v98' and record_key='jun'")
    ck('Q6 自訂四格：均大排的只改均大自己的，姿大仍是自動；設定有同步到雲端', mine == ['拍照', '天氣', '快速記帳', '旅行翻譯'] and other != mine and len(rec) == 1, (mine, other, len(rec)))
    pj.click('[data-v98act="edit"]'); pj.wait_for_selector('#v98Ed'); pj.select_option('[data-v98slot="1"]', 'photo'); pj.click('[data-v98act="save"]'); pj.wait_for_timeout(300)
    dup_blocked = pj.evaluate(QL) == mine
    pj.check('input[name="v98m"][value="auto"]'); pj.select_option('[data-v98slot="1"]', 'weather'); pj.click('[data-v98act="save"]'); pj.wait_for_timeout(300)
    ck('Q7 重複的格子不能存；可以改回依旅行階段自動切換', dup_blocked and pj.evaluate("v98Pref().mode") == 'auto', pj.evaluate(QL))
    wq = {}
    for w in (320, 390):
        pj.set_viewport_size({'width': w, 'height': 760}); pj.evaluate("render('home')"); pj.wait_for_timeout(250)
        wq[w] = pj.evaluate("(()=>{ const t=[...document.querySelectorAll('#v-home .v98-t')]; const r=t.map(x=>x.getBoundingClientRect()); return {over:document.documentElement.scrollWidth>innerWidth+1, sameH:new Set(r.map(x=>Math.round(x.height))).size===1, sameW:new Set(r.map(x=>Math.round(x.width))).size===1, minH:Math.min(...r.map(x=>x.height))}; })()")
    pj.set_viewport_size({'width': 390, 'height': 844})
    ck('Q8 四格在 320／390 寬度大小一致、不超出畫面、可點範圍至少 44px', all(not v['over'] and v['sameH'] and v['sameW'] and v['minH'] >= 44 for v in wq.values()), wq)
    # ===== V9.9 整合重複入口、統一按鈕大小 =====
    def sub(pg_, k): pg_.evaluate("setTab('sub',{sub:'%s'})" % k); pg_.wait_for_timeout(300)
    OLDTXT = "(()=>{ const t=document.querySelector('.view.active').innerHTML; return ['不會自動同步','Claude 帳號的私人空間','用<strong>同一個 Artifact 連結</strong>打開新版本','不是跨裝置的雲端同步'].filter(x=>t.indexOf(x)>-1); })()"
    sub(pj, 'settings')
    st = pj.evaluate("""(()=>{ const v=document.querySelector('.view.active'); const ti=[...v.children].map(c=>{ const h=c.querySelector&&c.querySelector('summary b,h3,strong'); return h?h.textContent.trim():''; }).filter(Boolean);
      const adv=v.querySelector('#v99SetAdv'); return {ti, open:adv&&adv.open, inAdv:adv?[...adv.querySelectorAll('.card h3')].map(h=>h.textContent.trim()):[], clear:!!(adv&&[...adv.querySelectorAll('button')].some(b=>/清除全部資料/.test(b.textContent))), file:!!(adv&&adv.querySelector('input[type=file]')), priv:(v.querySelector('#v81About')||{}).innerText||'' }; })()""")
    old1 = pj.evaluate(OLDTXT)
    ck('J1 設定頁：常用的（關於、資料安全中心、外觀、行程版本）在前；舊版備份與一致性檢查收進「進階工具」，按鈕都還在；過時說明已更正',
       st['ti'][:4] == ['關於與版本', '資料安全中心', '外觀', '行程版本'] and st['open'] is False and len(st['inAdv']) >= 3 and st['clear'] and st['file']
       and '自動同步到你們的雲端資料庫' in st['priv'] and '需要帳號登入' in st['priv'] and not old1, (st, old1))
    pj.click('#v99SetAdv > summary'); pj.wait_for_timeout(200)
    vis = pj.evaluate("[...document.querySelectorAll('#v99SetAdv button')].filter(b=>b.getBoundingClientRect().height>0).length")
    ck('J2 設定頁「進階工具」點開後，舊版按鈕看得到、能按', vis >= 3, vis)
    sub(pj, 'datasafety')
    ds = pj.evaluate("""(()=>{ const v=document.querySelector('.view.active'); const ti=[...v.children].map(c=>{ const h=c.querySelector&&c.querySelector('summary b,h3,strong'); return h?h.textContent.trim():''; }).filter(Boolean);
      const o=v.querySelector('#v99SafeOld'); const b=v.querySelector('#v99Upd [data-v80p0="preupdate"]'); const r=b&&b.getBoundingClientRect();
      return {ti, old:!!(o&&o.querySelector('#v91Card')&&o.querySelector('#v80Rescue')), btn:!!(r&&r.height>=40), steps:(v.querySelector('#v99Upd')||{}).innerText||''}; })()""")
    old2 = pj.evaluate(OLDTXT)
    ck('J3 資料安全中心：「更新網站前：先備份」排在最前面、按鈕看得到；Artifact 時期的搬家與救援工具收進「舊版工具」；過時說明已更正',
       ds['ti'][:4] == ['資料安全', '更新網站前：先備份', '雲端同步（帳號登入）', '下載備份'] and ds['old'] and ds['btn'] and '有新版本，點這裡更新' in ds['steps'] and not old2, (ds, old2))
    sub(pj, 'expenses')
    ex = pj.evaluate("""(()=>{ const s=document.getElementById('v80Safe_exp'), q=document.querySelector('.view.active .v81e-h'); if(!s||!q) return null;
      return {after: !!(q.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING), qTop: Math.round(q.getBoundingClientRect().top)}; })()""")
    ck('J4 花費頁：沒有紅色警示時，資料安全列在「快速記帳」下面，快速記帳不用往下捲', bool(ex) and ex['after'] and ex['qTop'] < 260, ex)
    sizes = {}
    for k, sel in (('contacts', '.view.active .v80-chips button'), ('phrase', '.view.active .v80-chips button'), ('pcenter', '.view.active .v81-nm')):
        sub(pj, k); sizes[k] = pj.evaluate("Math.min(...[...document.querySelectorAll('%s')].map(b=>b.getBoundingClientRect().height).filter(h=>h>0))" % sel)
    pj.evaluate("setTab('map')"); pj.wait_for_timeout(300)
    sizes['map'] = pj.evaluate("Math.min(...[...document.querySelectorAll('.view.active a.tag')].map(b=>b.getBoundingClientRect().height).filter(h=>h>0))")
    ck('J5 小按鈕統一放大：篩選按鈕、待辦名稱至少 40px，地圖連結至少 36px', sizes['contacts'] >= 40 and sizes['phrase'] >= 40 and sizes['pcenter'] >= 40 and sizes['map'] >= 36, sizes)
    # ===== V10.0 印度國內航班（Akasa Air 3/8、3/16） =====
    pj.evaluate("setTab('home')"); pj.wait_for_timeout(200)
    D14 = "(DATA.itinerary.find(d=>d.id==='d14').slots.map(s=>s[1]).join('｜'))"
    ck('FL1 國內航班資料還沒放進資料庫時：App 照常開啟，3/8 維持原本的行程、航班 3 段', pj.evaluate("typeof FLIGHTS_DOM_V100==='undefined' && FLIGHTS_V72.length===3") and '自行安排' in pj.evaluate(D14))
    old14 = pj.evaluate("'a:d14:'+slotHash(slotCore('從新德里前往果阿度假村（自行安排）'))")
    mut(pj, "STATE.done['%s']=true" % old14); sync(pj)
    sql("insert into records (space_id,collection,record_key,data,updated_by) values ($1,'content:code','FLIGHTS_DOM.105',$2::jsonb,$3)", sh_id, json.dumps({'t': open(os.path.join(PRIV, 'statements', 'FLIGHTS_DOM.105.js'), encoding='utf-8').read()}), jun_id)
    pj.reload(); loaded(pj); pj.wait_for_timeout(600); st_j = sync(pj)
    fl = pj.evaluate("FLIGHTS_V72.map(f=>f.dep.code+'>'+f.arr.code)")
    ck('FL2 放進資料庫後：航班 5 段，依日期排列（國內兩段在 3/7 之後、長榮返程之前）', fl == ['TPE>DEL', 'GAY>DEL', 'DEL>GOX', 'GOX>DEL', 'DEL>TPE'], fl)
    it = pj.evaluate("""(()=>{ const g=id=>DATA.itinerary.find(d=>d.id===id).slots; const a=g('d14'), b=g('d22'); const j=t=>a.concat(b).some(s=>s[1].indexOf(t)>-1);
      const iq=b.findIndex(s=>/^已購買｜Akasa/.test(s[1])), ib=b.findIndex(s=>/^19:55/.test(s[0]));
      return {self:j('自行安排'), f14:a.some(s=>s[0]==='10:50–13:30'&&/^已購買｜Akasa Air/.test(s[1])), keep14:a.some(s=>/^新月/.test(s[1]))&&a.some(s=>s[1]==='夜間覺察紀錄'), f22:iq>-1&&iq<ib&&b[iq][0]==='11:45–14:25', t13:b.some(s=>/T1 領取行李.*T3/.test(s[1])), n:FLIGHTS_DOM_V100.length}; })()""")
    pj.evaluate("setItinVersion('original')"); orig = pj.evaluate("DATA.itinerary.find(d=>d.id==='d14').slots.some(s=>s[0]==='10:50–13:30')"); pj.evaluate("setItinVersion('optimized')")
    ck('FL3 3/8、3/16 行程：換成機場、航班與 T1→T3 轉機；新月練習、夜間紀錄、長榮班機都保留；原始版也一樣', not it['self'] and it['f14'] and it['keep14'] and it['f22'] and it['t13'] and orig, it)
    new14 = pj.evaluate("(()=>{ const d=DATA.itinerary.find(x=>x.id==='d14'); const i=d.slots.findIndex(s=>/^已購買｜Akasa/.test(s[1])); return slotKey(d,i); })()")
    ck('FL4 舊「自行安排」格子的勾選搬到新的航班格，沒有不見', pj.evaluate("STATE.done['%s']===true && !('%s' in STATE.done)" % (new14, old14)), (new14, old14))
    tk = pj.evaluate("STATE.prepTasks.filter(t=>['T04','T05'].includes(t.id)).map(t=>[t.id,t.status,t.info.flightNo,t.info.code,/自行安排/.test(t.note)])")
    rec = sql("select data from records where collection='st:prep_tasks' and record_key='T04'")
    ck('FL5 行前任務 T04、T05 改為「已購買」並填入航班；訂位代號留空待你們填；有同步到雲端', len(tk) == 2 and all(x[1] == '已購買' and x[2] and x[3] == '' and not x[4] for x in tk) and len(rec) == 1 and '已購買' in json.dumps(rec[0]['data'], ensure_ascii=False), (tk, rec[:1]))
    pz.reload(); loaded(pz); pz.wait_for_timeout(600); st_z = sync(pz); st_j = sync(pj)
    ck('FL6 姿大的手機開啟後也自動更新，兩台裝置沒有產生需合併的衝突', pz.evaluate("STATE.prepTasks.find(t=>t.id==='T04').status") == '已購買' and '需合併' not in st_z['short'] and '需合併' not in st_j['short'], (st_z, st_j))
    pj.evaluate("setTab('sub',{sub:'transport'})"); pj.wait_for_timeout(400)
    tp = pj.evaluate("(()=>{ const v=document.querySelector('.view.active'); return {n:v.querySelectorAll('.eticket').length, t:v.innerText}; })()")
    pj.evaluate("setTab('sub',{sub:'booking'})"); pj.wait_for_timeout(300); bk = pj.inner_text('.v81b-sum')
    pj.evaluate("activeDay='d22'; setTab('itin')"); pj.wait_for_timeout(400)
    tz = pj.evaluate("[...document.querySelectorAll('#v-itin .v81x-tz')].map(x=>x.closest('.time').textContent)")
    au = pj.evaluate("v80Audit().filter(r=>/果阿|轉機/.test(r.label)&&!/住宿 21 晚/.test(r.label)).map(r=>[r.label,r.ok,r.level])")
    ck('FL7 機票及火車 5 張航班卡、預訂顯示 5 段、3/16 時區小標在長榮與抵台那兩格、資料檢查沒有果阿的警告',
       tp['n'] == 5 and '單一航廈' in tp['t'] and 'App 不追蹤這兩段' not in tp['t'] and '航班 5 段已購買' in bk and len(tz) == 2 and tz[0].startswith('19:55') and tz[1].startswith('04:20')
       and all(x[1] for x in au) and len(au) == 3 and not pj._errs, (tp['n'], bk, tz, au, pj._errs[:2]))
    # ===== V10.1 今日探險：依地點類型的現場模式、機場車站飯店導航 =====
    pj.evaluate("setTab('home')"); pj.wait_for_timeout(200)
    SLOT = "(()=>{ const d=DATA.itinerary.find(x=>x.id==='%s'); const i=d.slots.findIndex(s=>/%s/.test(s[1])); return {k:v81xPlace(d,d.slots[i][1]), u:u85NavFor(d,d.slots[i][1])||'', key:slotKey(d,i)}; })()"
    m1 = pj.evaluate(SLOT % ('d06', 'Mehtab Bagh')); m2 = pj.evaluate(SLOT % ('d09', 'Chaukhandi')); m3 = pj.evaluate(SLOT % ('d04', 'Govind Dev Ji'))
    ck('FM1 導航對應修正：3/1 月光花園不再導到泰姬瑪哈陵、3/3 五比丘迎佛塔不再導到達美克佛塔、Govind Dev Ji 有自己的導航',
       m1['k'] == 'mehtab' and m2['k'] == 'chaukhandi' and m3['k'] is None and 'Govind' in urllib.parse.unquote(m3['u']), (m1, m2, m3))
    pj.evaluate("activeDay='d14'; setTab('itin')"); pj.wait_for_timeout(400)
    r14 = pj.evaluate("""(()=>{ const v=document.querySelector('#v-itin'); const b=[...v.querySelectorAll('.v81x-tl [data-u85visit]')].map(x=>x.textContent.trim()); const a=[...v.querySelectorAll('.v81x-tl a[href]')].map(x=>decodeURIComponent(x.href));
      return {airport:b.filter(x=>x==='機場現場').length, hotel:b.filter(x=>x==='飯店資訊').length, t1:a.filter(x=>/Terminal 1/.test(x)).length, resort:a.filter(x=>/Goa resort/i.test(x)).length}; })()""")
    ck('FM2 3/8 時間軸：機場的每一格都有「機場現場」與德里 T1 導航；果阿度假村還沒確定，不產生導航', r14['airport'] >= 4 and r14['t1'] >= 3 and r14['hotel'] >= 1 and r14['resort'] == 0, r14)
    pj.evaluate("activeDay='d22'; setTab('itin')"); pj.wait_for_timeout(400)
    k22 = pj.evaluate(SLOT % ('d22', '在 T1 領取行李'))['key']
    pj.click('[id="v81x-%s"] [data-u85visit]' % k22); pj.wait_for_timeout(500)
    hv = pj.evaluate("""(()=>{ const v=document.getElementById('u85Visit'); return {open:!v.hidden, t:v.innerText, n:v.querySelectorAll('[data-v101chk]').length}; })()""")
    pj.click('#u85Visit [data-v101chk="0"]'); pj.wait_for_timeout(300); st_j = sync(pj)
    rec = sql("select data from records where collection='st:field_chk' and record_key='hub:del3:d22'")
    pj.click('[data-u85vclose]'); pj.wait_for_timeout(300); pj.click('[id="v81x-%s"] [data-u85visit]' % k22); pj.wait_for_timeout(400)
    again = pj.evaluate("document.querySelector('#u85Visit [data-v101chk=\"0\"]').checked"); pj.click('[data-u85vclose]'); pj.wait_for_timeout(300)
    ck('FM3 3/16 轉機現場：兩段航班、給司機看的 T3 英文地址、出發前檢查可勾選，勾選會同步到雲端且重開還在',
       hv['open'] and pj.evaluate("FLIGHTS_DOM_V100.find(f=>f.day==='d22').no") in hv['t'] and pj.evaluate("FLIGHTS_V72.filter(f=>f.dep&&f.dep.code==='DEL'&&/EVA/.test(f.airline)).pop().no") in hv['t'] and 'Terminal 3' in hv['t'] and hv['n'] == 5 and len(rec) == 1 and again, (hv['n'], hv['t'][:160], rec[:1], again))
    def visit(day, rx):
        pj.evaluate("activeDay='%s'; setTab('itin')" % day); pj.wait_for_timeout(300)
        k = pj.evaluate(SLOT % (day, rx))['key']; pj.click('[id="v81x-%s"] .u85-vbtn' % k); pj.wait_for_timeout(400)
        r = pj.evaluate("""(()=>{ const v=document.getElementById('u85Visit'); return {h:[...v.querySelectorAll('.u85-vb > section.card h3')].map(x=>x.textContent), t:v.innerText, ask:v.querySelectorAll('[data-u85ask]').length, exp:!!v.querySelector('[data-v81quick="expense"]'), more:!!v.querySelector('.v101-more')}; })()""")
        pj.click('[data-u85vclose]'); pj.wait_for_timeout(250); return r
    vm, vg, vt = visit('d03', 'Chandni'), visit('d08', 'Assi Ghat'), visit('d02', 'Kalkaji')
    ck('FM4 景點現場模式依類型：市集＝議價與安全＋記一筆；河壇＝安全與禮節、不顯示空的神祇區、問導遊有問題；寺廟保留參拜規則＋一般參拜提醒',
       '逛市集' in vm['h'][0] and vm['exp'] and '河壇現場' in vg['h'][0] and not any('神祇與故事' in x for x in vg['h']) and vg['ask'] == 3
       and '參拜規則' in vt['h'][0] and vt['more'] and [x[0] for x in vg['h']] == [str(i + 1) for i in range(len(vg['h']))], (vm['h'], vg['h'], vt['h']))
    pj.evaluate("activeDay='d14'; setTab('itin')"); pj.wait_for_timeout(300); pj.evaluate("u85Sheet('nav')"); pj.wait_for_timeout(300)
    ns = pj.inner_text('#u85Sheet'); pj.evaluate("u85SheetClose()")
    ck('FM5 導航面板列出交通地點（德里 T1、果阿 Mopa 機場）；度假村沒確定時寫「還沒確定」不給導航', '交通與其他地點' in ns and 'Terminal 1' in ns and 'Mopa' in ns and '住宿還沒確定名稱與地址' in ns and not pj._errs, (ns[:300], pj._errs[:2]))
    # ===== V10.2 今日票券 =====
    pj.evaluate("v102Date='2027-03-08'; setTab('sub',{sub:'todaytix'})"); pj.wait_for_timeout(400)
    tt = pj.evaluate("(()=>{ const v=document.querySelector('.view.active'); return {t:v.innerText, fl:v.querySelectorAll('.v102-fl').length}; })()")
    pj.evaluate("v102Date=null; activeDay='d14'; setTab('itin')"); pj.wait_for_timeout(300); pj.evaluate("u85Sheet('tix')"); pj.wait_for_timeout(300)
    sh = pj.inner_text('#u85Sheet'); has_btn = pj.evaluate("!!document.querySelector('#u85Sheet [data-sub=\"todaytix\"]')"); pj.evaluate("u85SheetClose()")
    tile = pj.evaluate("V98_T.tickets[2]")
    ck('TK1 今日票券：3/8 顯示 Akasa 航班卡、訂位代號待填寫；今日探險的票券面板有入口並列出國內航班；首頁「電子票券」改開今日票券',
       tt['fl'] == 1 and pj.evaluate("FLIGHTS_DOM_V100.find(f=>f.day==='d14').no") in tt['t'] and '待填寫' in tt['t'] and has_btn and pj.evaluate("FLIGHTS_DOM_V100.find(f=>f.day==='d14').no") in sh and 'todaytix' in tile, (tt['fl'], sh[:200], tile))
    # ===== V10.3 行前準備：7 大分類＋母任務／子任務 =====
    pj.evaluate("setTab('sub',{sub:'pcenter'})"); pj.wait_for_timeout(300)
    pr = pj.evaluate("""(()=>{ const names=V81_GROUPS.map(g=>g[0]); const open=v81Tasks().filter(t=>pIsActive(t)&&!pIsDone(t)); const miss=open.filter(t=>names.indexOf(v81Grp(t))<0).map(t=>t.id);
       return {names, miss, hdr:document.querySelectorAll('#v81Wrap .v81-ch').length, note:document.getElementById('v81Wrap').innerText}; })()""")
    ck('PR1 行前準備分成 7 大分類，每一項待辦都在其中一類；說明改成「會同步到雲端」',
       pr['names'] == ['證件與簽證', '機票與交通', '住宿', '導遊與門票', '金錢、網路與保險', '行李、健康與其他', '行前學習'] and not pr['miss'] and pr['hdr'] == 7 and '資料只存在這台裝置' not in pr['note'] and '同步到雲端' in pr['note'], (pr['names'], pr['miss'], pr['hdr']))
    pj.evaluate("v81Open=new Set(['證件與簽證']); v103GOpen={'印度電子簽證':true}; v81Refresh()"); pj.wait_for_timeout(300)
    PH = '[data-v103g="證件與簽證|印度電子簽證"]'
    before = pj.inner_text(PH)
    pj.click('#v81Wrap .v103-kids [data-v81ck="D04"]'); pj.wait_for_timeout(400); sync(pj)
    after = pj.inner_text(PH)
    rec = sql("select data from records where collection='st:prep_tasks' and record_key='D04'")
    pj.evaluate("v81Toggle('D04')"); pj.wait_for_timeout(300); sync(pj)
    back = pj.evaluate("pIsDone(pTaskById('D04'))")
    ck('PR2 母任務「印度電子簽證」0/4：勾子任務「申辦」後變 1/4 並同步到雲端；取消勾選會還原',
       '0/4' in before and '1/4' in after and len(rec) == 1 and '已完成' in json.dumps(rec[0]['data'], ensure_ascii=False) and back is False, (before, after, rec[:1], back))
    pj.evaluate("v81Open=new Set(['導遊與門票']); v81Refresh()"); pj.wait_for_timeout(200)
    gi = pj.evaluate("V81_GROUPS.findIndex(g=>g[0]==='導遊與門票')")
    pj.fill('#v81add-%d' % gi, '測試新增事項PR3'); pj.click('[data-v81add="%d"]' % gi); pj.wait_for_timeout(300)
    t3 = pj.evaluate("(()=>{ const t=STATE.prepTasks.find(x=>x.title==='測試新增事項PR3'); return t?[t.id,t.cat,v81Grp(t)]:null; })()")
    pj.evaluate("(()=>{ const i=STATE.prepTasks.findIndex(x=>x.title==='測試新增事項PR3'); if(i>-1){ STATE.prepTasks.splice(i,1); pSave(); v81Refresh(); } })()"); sync(pj)
    ck('PR3 在「導遊與門票」新增的事項，留在同一個分類；頁面沒有程式錯誤', bool(t3) and t3[2] == '導遊與門票' and not pj._errs, (t3, pj._errs[:2]))
    # ===== V10.4 住宿整合：今晚住哪裡、換飯店提醒、住宿費用 =====
    sql("insert into records (space_id,collection,record_key,data,updated_by) values ($1,'content:code','STAYS_PUB.106',$2::jsonb,$3)", sh_id, json.dumps({'t': open(os.path.join(PRIV, 'statements', 'STAYS_PUB.106.js'), encoding='utf-8').read()}), jun_id)
    pj.reload(); loaded(pj); pj.wait_for_timeout(600); sync(pj)
    exp0 = pj.evaluate("v80ExpTotals().total")
    pj.evaluate("activeDay='d07'; setTab('itin')"); pj.wait_for_timeout(400)
    st1 = pj.evaluate("""(()=>{ const h3=DATA.hotels.find(h=>h.id==='h3'), h4=DATA.hotels.find(h=>h.id==='h4'); const chg=document.querySelector('.v104-chg'), c=document.getElementById('v104-h4');
      return {chg:chg?chg.innerText:'', card:c?c.innerText:'', h3:h3.zh, h4:h4.zh, pub:Object.keys(V104_PUB).length}; })()""")
    pj.evaluate("activeDay='d22'; setTab('itin')"); pj.wait_for_timeout(300); none22 = pj.evaluate("(document.querySelector('.v104-none')||{}).innerText||''")
    pj.evaluate("activeDay='d01'; setTab('itin')"); pj.wait_for_timeout(300); d01 = pj.evaluate("(()=>{ const c=document.getElementById('v104-h1'); return {t:c?c.innerText:'', nav:!!(c&&c.querySelector('a.v104-btn.pri'))}; })()")
    ck('ST1 每日行程「今晚住哪裡」：3/1 顯示換飯店提醒（退房→入住）與第 1/3 晚；最後一天寫搭機返台；德里還在候選時不給導航',
       st1['pub'] == 4 and '今天換飯店' in st1['chg'] and st1['h3'] in st1['chg'] and st1['h4'] in st1['chg'] and '第 1 晚／共 3 晚' in st1['card'] and '返回飯店' in st1['card']
       and '搭機返台' in none22 and '候選' in d01['t'] and not d01['nav'], (st1['chg'][:120], st1['card'][:120], none22[:40], d01))
    pj.evaluate("activeDay='d07'; v104Open={h4:true}; v104Edit='h4'; setTab('itin')"); pj.wait_for_timeout(400)
    F = '[data-v104form="h4"] '
    pj.fill(F + '[name=total]', '54000'); pj.select_option(F + '[name=cur]', 'INR'); pj.fill(F + '[name=rate]', '0.38'); pj.fill(F + '[name=roomType]', '測試房型'); pj.fill(F + '[name=guests]', '2'); pj.select_option(F + '[name=bookState]', '已確認')
    pj.click(F + 'button[type=submit]'); pj.wait_for_timeout(500); sync(pj)
    hs = pj.evaluate("JSON.stringify(STATE.hotelStatus.h4)"); tk = pj.evaluate("STATE.prepTasks.filter(t=>t.link&&t.link.kind==='hotel'&&t.link.id==='h4').map(t=>t.status)")
    rec = sql("select data from records where collection='st:hotel_status' and record_key='h4'")
    pj.evaluate("setTab('sub',{sub:'hotels'})"); pj.wait_for_timeout(300); hp = pj.evaluate("!!(document.querySelector('[data-hotel-confirm=\"h4\"]')||{}).checked")
    ck('ST2 編輯住宿資料：總金額 INR 54,000 以訂房時匯率存成 NT$20,520；訂房已確認 → 行前任務完成、飯店住宿頁同步打勾、雲端也有',
       '"totalTwd":20520' in hs and '"guests":2' in hs and tk and all(x == '已完成' for x in tk) and hp and len(rec) == 1 and '20520' in json.dumps(rec[0]['data']), (hs, tk, hp, rec[:1]))
    pj.evaluate("v104PayStart('h4')"); pj.wait_for_timeout(500)
    pj.fill('#v80ExpForm [name=amount]', '20000'); pj.select_option('#v80ExpForm [name=stayPay]', '訂金')
    sid = pj.evaluate("document.querySelector('#v80ExpForm [name=stayId]').value"); pj.click('#v80ExpForm button[type=submit]'); pj.wait_for_timeout(500)
    pj.evaluate("v104PayStart('h4')"); pj.wait_for_timeout(500)
    pj.fill('#v80ExpForm [name=amount]', '9999'); pj.fill('#v80ExpForm [name=name]', '住宿未付款測試')
    pj.evaluate("(()=>{ const f=document.getElementById('v80ExpForm'); f.querySelector('details.v81e-adv').open=true; f.elements.namedItem('paid').checked=false; })()"); pj.click('#v80ExpForm button[type=submit]'); pj.wait_for_timeout(500); sync(pj)
    pay = pj.evaluate("(()=>{ const p=v104Pays('h4'); return {a:p.actual, u:p.unpaid, cur:p.unpaidCur, st:p.state, n:p.mine.length, up:p.unpaidRecs.length, dep:p.byType['訂金']}; })()")
    exp1 = pj.evaluate("v80ExpTotals().total")
    ck('ST3 記一筆住宿付款：自動帶入飯店；付訂金 INR 20,000 → 已付 NT$7,600、未付 INR 34,000；未付款的紀錄與訂單金額都不算進花費（總支出只多 NT$7,600）',
       sid == 'h4' and pay['a'] == 7600 and pay['u'] == 34000 and pay['cur'] == 'INR' and pay['st'] == '已付部分' and pay['up'] == 1 and pay['dep'] == 7600 and round(exp1 - exp0) == 7600, (sid, pay, exp0, exp1))
    pj.evaluate("STATE.rates.INR=0.5; saveState('')"); pj.wait_for_timeout(200)
    after = pj.evaluate("(()=>{ const x=STATE.expenses.find(e=>e.stayId==='h4'&&e.paid); return [x.twd, STATE.hotelStatus.h4.totalTwd, v104Pays('h4').actual]; })()")
    pj.evaluate("STATE.rates.INR=0.38; saveState('')")
    pj.evaluate("setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(400)
    ec = pj.evaluate("(()=>{ const c=document.getElementById('v104Exp'); const prev=c&&c.previousElementSibling; return {t:c?c.innerText:'', near:!!(prev&&/各類別/.test(prev.innerText))}; })()")
    ck('ST4 更新匯率後：已入帳金額與訂單換算都不變；記帳頁「住宿費用明細」放在各類別旁，列出 7 段住宿', after == [7600, 20520, 7600] and ec['near'] and '住宿費用明細' in ec['t'] and '21 晚' in ec['t'] and ec['t'].count('晚・') >= 7, (after, ec['near'], ec['t'][:200]))
    pj.evaluate("activeDay='d01'; v104Open={h1:true}; v104Edit='h1'; setTab('itin')"); pj.wait_for_timeout(300)
    pj.fill('[data-v104form="h1"] [name=nameZh]', '測試德里飯店'); pj.fill('[data-v104form="h1"] [name=nameEn]', 'Test Delhi Hotel'); pj.click('[data-v104form="h1"] button[type=submit]'); pj.wait_for_timeout(400)
    rn = pj.evaluate("(()=>{ const c=document.getElementById('v104-h1'); return {card:c.innerText, nav:!!c.querySelector('a.v104-btn.pri'), data:DATA.hotels.find(h=>h.id==='h1').zh}; })()")
    pj.evaluate("setTab('sub',{sub:'hotels'})"); pj.wait_for_timeout(300); hpn = pj.evaluate("document.querySelector('.view.active').innerText.indexOf('Test Delhi Hotel')>-1")
    pj.evaluate("(()=>{ const s=Object.assign({},STATE.hotelStatus.h1); delete s.nameZh; delete s.nameEn; STATE.hotelStatus.h1=s; saveState(''); v104Apply(); })()")
    back = pj.evaluate("DATA.hotels.find(h=>h.id==='h1').zh")
    ck('ST5 德里飯店確定後改名稱：每日行程、飯店住宿頁、導航一起更新；清掉後回到原本的候選名稱', rn['data'] == '測試德里飯店' and '測試德里飯店' in rn['card'] and rn['nav'] and hpn and '候選' in back, (rn['data'], rn['nav'], hpn, back))
    au = pj.evaluate("v80Audit().filter(r=>/住宿 21 晚/.test(r.label)).map(r=>r.ok)")
    pj.evaluate("""(()=>{ STATE.expenses=STATE.expenses.filter(x=>x.stayId!=='h4'); const s=Object.assign({},STATE.hotelStatus.h4); ['total','cur','rate','totalTwd','roomType','guests'].forEach(k=>delete s[k]); s.bookState='待確認'; s.confirmed=false; STATE.hotelStatus.h4=s;
      STATE.prepTasks.filter(t=>t.link&&t.link.kind==='hotel'&&t.link.id==='h4').forEach(t=>pSetStatus(t,t.v81prev&&t.v81prev!=='已完成'?t.v81prev:'待確認')); saveState(''); })()"""); sync(pj)
    ck('ST6 資料一致性：住宿 21 晚（北印度 12、德里過渡 1、果阿 8）；測試資料清除後總支出回到原本；沒有程式錯誤', au == [True] and round(pj.evaluate("v80ExpTotals().total")) == round(exp0) and not pj._errs, (au, pj._errs[:2]))
    # ===== 記帳：自動帶入城市、城市與類別統計、最終結算（V10.5） =====
    lg0 = pj.evaluate("(()=>{ const T=v80ExpTotals(); return {total:T.total, net:T.netJun, vd:viewDate||null}; })()")
    ca = pj.evaluate("[['2027-02-27','09:30'],['2027-02-27','15:00'],['2027-03-07','08:00'],['2027-03-07','18:00'],['2027-02-10','10:00'],['2027-03-20','']].map(([d,t])=>v105CityAt(d,t))")
    pj.evaluate("viewDate='2027-02-27'; v80ExpEdit=null; v80ExpRefund=null; setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(300)
    pj.evaluate("document.querySelector('#v80ExpForm details.v81e-adv').open=true")
    def lgtime(t):
        pj.fill('#v80ExpForm input[name=time]', t); pj.dispatch_event('#v80ExpForm input[name=time]', 'change'); return pj.eval_on_selector('#v80ExpForm input[name=city]', 'e=>e.value')
    c1 = lgtime('08:15'); c2 = lgtime('16:00')
    pj.fill('#v80ExpForm [name=amount]', '500'); pj.fill('#v80ExpForm [name=name]', 'LG自動城市測試'); pj.click('#v80ExpForm button[type=submit]'); pj.wait_for_timeout(500)
    lr = pj.evaluate("(()=>{ const x=STATE.expenses.find(y=>y.name==='LG自動城市測試'); return x?{city:x.city,date:x.date,time:x.time,twd:v80Val(x),paid:!!x.paid}:null; })()")
    pj.evaluate("document.querySelector('#v80ExpForm details.v81e-adv').open=true")
    pj.fill('#v80ExpForm input[name=city]', '法特普爾西克里'); c3 = lgtime('09:00')
    ck('LG1 快速記帳自動帶入城市：換城市那天中午前是出發城市、之後是抵達城市；改時間會跟著改；自己改過城市就不再自動改；存檔城市正確',
       ca == ['齋浦爾', '阿格拉', '菩提伽耶', '新德里', '台灣（行前）', '台灣（回國後）'] and c1 == '齋浦爾' and c2 == '阿格拉' and lr and lr['city'] == '阿格拉' and lr['time'] == '16:00' and c3 == '法特普爾西克里', (ca, c1, c2, lr, c3))
    mut(pj, """const mk=(o)=>Object.assign({kind:'spend',cur:'INR',rate:0.38,paid:true,owner:'shared',ratioJun:50,shared:true,date:'2027-02-27',time:'12:00',updatedAt:new Date().toISOString()},o);
      STATE.expenses.push(mk({id:'lg105-1',name:'LG午餐',cat:'餐飲',amount:1000,twd:380,payer:'均大',city:'阿格拉 Agra'}));
      STATE.expenses.push(mk({id:'lg105-2',name:'LG嘟嘟車',cat:'交通',amount:300,twd:114,payer:'姿大',city:'Agra'}));
      STATE.expenses.push(mk({id:'lg105-3',name:'LG圍巾',cat:'購物',amount:2000,twd:760,payer:'姿大',owner:'zi',ratioJun:0,shared:false,city:'齋浦爾 Jaipur',date:'2027-02-26'}));
      STATE.expenses.push(mk({id:'lg105-4',name:'LG晚餐',cat:'餐飲',amount:800,twd:304,payer:'均大',owner:'pending',city:'阿格拉附近'}));
      STATE.expenses.push(mk({id:'lg105-5',name:'LG未付課程',cat:'其他',amount:5000,twd:1900,payer:'均大',paid:false,city:'瓦拉納西'}));
      STATE.expenses.push(mk({id:'lg105-6',name:'LG提款',kind:'atm',amount:10000,twd:3800,payer:'均大',city:'新德里'}))""")
    pj.evaluate("setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(300)
    sg = pj.evaluate("""(()=>{ const b=document.getElementById('v105Stats'); const rows=[...b.querySelectorAll('.v105-bars')[1].querySelectorAll('li b')].map(x=>x.textContent);
      const T=v80ExpTotals(), A=v105Stats('all'), J=v105Stats('jun'), Z=v105Stats('zi'), g=b.querySelector('.v105-grid');
      const ag=A.city['阿格拉']; return {rows, agN:ag?ag.n:0, all:Math.round(A.total)===Math.round(T.total), jun:Math.round(J.total)===Math.round(T.bJun), zi:Math.round(Z.total)===Math.round(T.bZi),
        cols:getComputedStyle(g).gridTemplateColumns.split(' ').length, tap:Math.min(...[...b.querySelectorAll('.v105-who button')].map(x=>x.getBoundingClientRect().height)),
        nextV104:!!(b.nextElementSibling&&b.nextElementSibling.id==='v104Exp')}; })()""")
    ck('LG2 統計：「阿格拉 Agra / Agra / 阿格拉附近」合併成同一城市、依行程順序；全部與個人負擔加總和雙人分帳一致；手機一欄、按鈕夠大',
       sg['rows'].count('阿格拉') == 1 and sg['agN'] >= 4 and sg['rows'].index('齋浦爾') < sg['rows'].index('阿格拉') and sg['all'] and sg['jun'] and sg['zi'] and sg['cols'] == 1 and sg['tap'] >= 44 and sg['nextV104'], sg)
    pj.evaluate("STATE.rates.INR=(Number(STATE.rates.INR)||0.38)*1.2; saveState('')")
    pj.evaluate("setTab('sub',{sub:'settle'})"); pj.wait_for_timeout(300)
    se = pj.evaluate("""(()=>{ const T=v80ExpTotals(), v=document.querySelector('.v105'); const iss=[...v.querySelectorAll('.v105-iss')].map(d=>d.querySelector('summary b').textContent+':'+d.textContent);
      return {net:T.netJun, total:T.total, big:v.querySelector('.v105-res .big').textContent, own:iss.some(t=>/^還沒選「算誰的」/.test(t)&&/LG晚餐/.test(t)), unpaid:iss.some(t=>/^標示「未付款」/.test(t)&&/LG未付課程/.test(t)),
        atm:/ATM 提款[\s\S]*筆/.test(v.innerText), tile:V98_T.settle[2]}; })()""")
    exp_total = lg0['total'] + 380 + 114 + 760 + 304 + (lr['twd'] if lr and lr['paid'] else 0)
    ck('LG3 最終結算：誰付誰的金額正確（只算已付、已設定分攤）；未付款、ATM 不算花費；待確認的紀錄列出來；更新匯率不改變；首頁「最終分帳」打開這頁',
       round(se['net'] - lg0['net']) == 133 and round(se['total']) == round(exp_total) and ('NT$' in se['big']) and se['own'] and se['unpaid'] and se['atm'] and 'data-sub="settle"' in se['tile'], (se, exp_total, lg0))
    pj.click('[data-v105done]'); pj.wait_for_timeout(200); pj.click('[data-v105done]'); pj.wait_for_timeout(300); sync(pj); sync(pz)
    d_j = pj.evaluate("(v105Done()||{}).text||''"); d_z = pz.evaluate("(v105Done()||{}).text||''")
    mut(pj, "STATE.expenses.push({id:'lg105-7',kind:'spend',name:'LG加點',cat:'餐飲',cur:'TWD',rate:1,amount:50,twd:50,paid:true,payer:'均大',owner:'shared',ratioJun:50,shared:true,date:'2027-02-28',time:'20:00',city:'阿格拉',updatedAt:new Date().toISOString()})")
    pj.evaluate("rerenderCurrent()"); pj.wait_for_timeout(200); chg = pj.evaluate("(document.querySelector('.v105-done.warn')||{}).textContent||''")
    pj.click('[data-v105done]'); pj.wait_for_timeout(100); pj.click('[data-v105done]'); pj.wait_for_timeout(200)
    pj.click('[data-v105undo]'); pj.wait_for_timeout(200); sync(pj); sync(pz)
    ck('LG4 標記結算完成：兩台手機同步；之後又記帳會提醒重新確認；取消標記後兩邊都清掉', bool(d_j) and d_j == d_z and '重新確認' in chg and pj.evaluate("v105Done()") is None and pz.evaluate("v105Done()") is None, (d_j, d_z, chg))
    pj.evaluate("""(()=>{ STATE.rates.INR=STATE.rates.INR/1.2; STATE.expenses=STATE.expenses.filter(x=>!/^lg105-/.test(x.id)&&x.name!=='LG自動城市測試'); viewDate=%s; saveState(''); })()""" % (json.dumps(lg0['vd'])))
    sync(pj); sync(pz)
    ck('LG5 測試資料清除後總支出回到原本；兩台手機沒有程式錯誤', round(pj.evaluate("v80ExpTotals().total")) == round(lg0['total']) and round(pz.evaluate("v80ExpTotals().total")) == round(lg0['total']) and not pj._errs and not pz._errs, (pj._errs[:2], pz._errs[:2]))
    # ===== 分帳簡化（V10.6）：記帳只問「誰付的錢」「這筆算誰的」 =====
    sp0 = pj.evaluate("(()=>{ const T=v80ExpTotals(); return {total:T.total, net:T.netJun}; })()")
    pj.evaluate("v80ExpEdit=null; v80ExpRefund=null; setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(300)
    dflt = pj.evaluate("(()=>{ const c=document.querySelector('#v80ExpForm input[name=owner]:checked'); const own=document.getElementById('v106Own'); return {v:c?c.value:'', main:!!(own&&!own.closest('details'))}; })()")
    pj.fill('#v80ExpForm [name=amount]', '100'); pj.click('#v80ExpForm label:has(input[name=cur][value="TWD"])')
    pj.click('#v80ExpForm label:has(input[name=payer][value="均大"])'); w1 = pj.inner_text('#v106Who')
    pj.click('#v80ExpForm label:has(input[name=payer][value="姿大"])'); pj.click('#v80ExpForm label:has(input[name=owner][value="jun"])'); w2 = pj.inner_text('#v106Who')
    pj.evaluate("document.querySelector('#v80ExpForm details.v81e-adv').open=true"); pj.fill('#v80ExpForm [name=ratioJun]', '70'); w3 = pj.inner_text('#v106Who')
    pj.fill('#v80ExpForm [name=name]', 'SP比例測試'); pj.click('#v80ExpForm button[type=submit]'); pj.wait_for_timeout(500)
    sr = pj.evaluate("(()=>{ const x=STATE.expenses.find(y=>y.name==='SP比例測試'); return x?{o:x.owner,r:x.ratioJun,p:x.payer}:null; })()")
    ck('SP1 記帳表單：「這筆算誰的」直接在主畫面、預設兩人平分；下面一行白話寫出誰要給誰多少；改比例會自動選「其他比例」並正確存檔',
       dflt == {'v': 'shared', 'main': True} and '姿大要給均大 NT$50' in w1 and '均大要給姿大 NT$100' in w2 and '均大要給姿大 NT$70' in w3 and sr == {'o': 'custom', 'r': 70, 'p': '姿大'}, (dflt, w1, w2, w3, sr))
    mut(pj, """const mk=(o)=>Object.assign({kind:'spend',cur:'TWD',rate:1,paid:true,owner:'pending',ratioJun:50,date:'2027-02-27',time:'12:00',city:'阿格拉',cat:'餐飲',updatedAt:new Date().toISOString()},o);
      STATE.expenses.push(mk({id:'sp106-1',name:'SP晚餐',amount:300,twd:300,payer:'均大'})); STATE.expenses.push(mk({id:'sp106-2',name:'SP嘟嘟車',amount:100,twd:100,payer:'姿大'}))""")
    pj.evaluate("setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(300)
    lst = pj.evaluate("(()=>{ const o=document.getElementById('v81eOwn'); return o?o.innerText:''; })()")
    pj.click('[data-v106all]'); pj.wait_for_timeout(200)
    mid = pj.evaluate("STATE.expenses.filter(x=>/^sp106-/.test(x.id)).map(x=>x.owner)")
    pj.click('[data-v106all]'); pj.wait_for_timeout(300); sync(pj); sync(pz)
    aft = pj.evaluate("STATE.expenses.filter(x=>/^sp106-/.test(x.id)).map(x=>x.owner)"); aftz = pz.evaluate("STATE.expenses.filter(x=>/^sp106-/.test(x.id)).map(x=>x.owner)")
    card = pj.evaluate("(()=>{ const c=document.querySelector('.v106-split'), T=v80ExpTotals(); const big=c.querySelector('.v106-big').textContent; const m=big.match(/NT\\$([\\d,]+)/); return {big, n:m?Number(m[1].replace(/,/g,'')):0, net:T.netJun, txt:c.innerText}; })()")
    ck('SP2 還沒選的紀錄：寫「還沒選「算誰的」」；「全部設成兩人平分」要按兩次才會改、改完兩台手機同步；分帳卡只寫付了／該出與誰給誰',
       '還沒選「算誰的」' in lst and 'SP晚餐' in lst and mid == ['pending', 'pending'] and aft == ['shared', 'shared'] and aftz == ['shared', 'shared']
       and '付了' in card['txt'] and '該出' in card['txt'] and abs(card['n'] - round(abs(card['net']))) <= 1 and round(card['net'] - sp0['net']) == round(-70 + 150 - 50), (lst[:120], mid, aft, aftz, card['big'], card['net'], sp0['net']))
    pj.click('#v80ExpForm label:has(input[name=kind][value="atm"])'); pj.wait_for_timeout(100); hid = pj.evaluate("document.getElementById('v106Own').hidden")
    pj.evaluate("(()=>{ STATE.expenses=STATE.expenses.filter(x=>!/^sp106-/.test(x.id)&&x.name!=='SP比例測試'); saveState(''); })()"); sync(pj); sync(pz)
    ck('SP3 選「提款」時不問算誰的；測試資料清除後金額回到原本；沒有程式錯誤', hid and round(pj.evaluate("v80ExpTotals().total")) == round(sp0['total']) and round(pj.evaluate("v80ExpTotals().netJun")) == round(sp0['net']) and not pj._errs and not pz._errs, (hid, pj._errs[:2], pz._errs[:2]))
    # ===== 旅行翻譯：印地語拼字與發音檢查、當地人確認（V10.7） =====
    pj.evaluate("v80PhQ=''; v80PhCat='basic'; setTab('sub',{sub:'phrase'})"); pj.wait_for_timeout(300)
    ph = pj.evaluate("""(()=>{ const F=V80_PH.filter(p=>p.fix); const ids=V80_PH.map(p=>p.id); const v=document.querySelector('.view.active');
      return {n:V80_PH.length, uniq:new Set(ids).size, fixN:F.length, fixIds:F.map(p=>p.id), allOld:F.every(p=>p.fix.why&&(p.fix.hi||p.fix.ro)), intro:v.querySelector('.card p.muted').innerText,
        row:[...v.querySelectorAll('.v80-ph')].find(r=>/洗手間/.test(r.innerText)).textContent, guide:(v.querySelector('.v107-guide')||{}).textContent||'', chip:!!v.querySelector('[data-v80phc="checked"]')}; })()""")
    pj.fill('#v80PhQ', 'kuli'); pj.wait_for_timeout(300); srch = pj.evaluate("[...document.querySelectorAll('#v80PhList .v80-ph .zh')].map(x=>x.textContent)"); pj.fill('#v80PhQ', ''); pj.wait_for_timeout(200)
    ck('PH1 印地語檢查：208 句都在、編號不變；改了 9 句並標示「已校對」與原本寫法；說明寫清楚檢查日期且仍非母語者校對；新拼音搜得到',
       ph['n'] == 208 and ph['uniq'] == 208 and ph['fixN'] == 9 and ph['allOld'] and '2026/12/30' in ph['intro'] and '不是印地語母語者' in ph['intro'] and 'टॉयलेट' in ph['row'] and '已校對' in ph['row'] and '原本寫' in ph['row']
       and 'ㄆ一ㄦ' in ph['guide'] and 'Bhaiya' in ph['guide'] and ph['chip'] and srch == ['我需要搬運工'], (ph['n'], ph['fixN'], ph['fixIds'], ph['intro'][:80], srch))
    pj.click('[data-v107open="basic-15"]'); pj.fill('[data-v107note="basic-15"]', 'यह कितने का है जी?'); pj.click('[data-v107ck="no|basic-15"]'); pj.wait_for_timeout(300)
    pj.click('[data-v107open="basic-01"]'); pj.click('[data-v107ck="ok|basic-01"]'); pj.wait_for_timeout(300); sync(pj); sync(pz)
    c_j = pj.evaluate("[v107Ck('basic-15'), v107Ck('basic-01')]"); c_z = pz.evaluate("[v107Ck('basic-15'), v107Ck('basic-01')]")
    pz.evaluate("v80PhQ=''; v80PhCat='checked'; setTab('sub',{sub:'phrase'})"); pz.wait_for_timeout(300)
    zl = pz.evaluate("(()=>{ const r=[...document.querySelectorAll('#v80PhList .v80-ph')].find(x=>/這個多少錢/.test(x.innerText)); return {t:r?r.innerText:'', intro:document.querySelector('.view.active .card p.muted').innerText}; })()")
    ck('PH2 當地人確認：記「看得懂／看不懂」和對方建議，兩台手機同步；「校對與確認」列出來；說明顯示確認句數',
       c_j[0] and c_j[0]['s'] == 'no' and c_j[0]['note'] == 'यह कितने का है जी?' and c_j[0]['by'] == 'jun' and c_j[1]['s'] == 'ok' and c_z[0] and c_z[0]['s'] == 'no' and c_z[1] and c_z[1]['s'] == 'ok'
       and '當地人看不懂' in zl['t'] and 'यह कितने का है जी?' in zl['t'] and '看得懂 1 句、看不懂 1 句' in zl['intro'], (c_j, c_z, zl['t'][:160], zl['intro'][-60:]))
    pj.evaluate("v80PhCat='basic'; v80PhRefresh()"); pj.click('[data-v107open="basic-15"]'); pj.click('[data-v107ck="clr|basic-15"]'); pj.wait_for_timeout(200)
    pj.click('[data-v107open="basic-01"]'); tap = pj.evaluate("Math.min(...[...document.querySelectorAll('#v107ck-basic-01 .v107-btns button')].map(b=>b.getBoundingClientRect().height))")
    pj.click('[data-v107ck="clr|basic-01"]'); pj.wait_for_timeout(200); sync(pj); sync(pz)
    pj.evaluate("setTab('sub',{sub:'emergency'})"); pj.wait_for_timeout(300); sos = pj.evaluate("document.querySelector('.view.active').innerText")
    ck('PH3 清除確認後兩台都清掉；按鈕夠大；緊急求助頁也用修正後的句子；沒有程式錯誤',
       pj.evaluate("v107Ck('basic-15')") is None and pz.evaluate("v107Ck('basic-15')") is None and pz.evaluate("v107Ck('basic-01')") is None and tap >= 44 and 'इमरजेंसी' in sos and not pj._errs and not pz._errs, (tap, pj._errs[:2], pz._errs[:2]))
    # ===== 全站智慧地圖（V10.8）：每日地圖、景點地圖工具、旅行地圖 8 圖層、住宿、離線 =====
    _tile = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'test_map_tile.png'), 'rb').read()
    for _c in (ctxJ, pz.context):
        _c.route('https://tile.openstreetmap.org/**', lambda r: r.fulfill(status=200, body=_tile, headers={'content-type': 'image/png'}))
    pj.evaluate("activeDay='d06'; setTab('itin')"); pj.wait_for_timeout(300)
    m0 = pj.evaluate("(()=>{ const c=document.getElementById('v108Card'); return {card:!!c, geo:Object.keys(V108_GEO.p).length, nog:document.querySelectorAll('#v108Card .v108-nog').length}; })()")
    ck('MP1 地點座標還沒放進資料庫時：每日地圖照常顯示，沒有座標的地點註明「座標待確認」，導航改用名稱', m0['card'] and m0['geo'] == 0 and m0['nog'] >= 5 and not pj._errs, (m0, pj._errs[:2]))
    sql("insert into records (space_id,collection,record_key,data,updated_by) values ($1,'content:code','GEO.109',$2::jsonb,$3)", sh_id, json.dumps({'t': open(os.path.join(PRIV, 'statements', 'GEO.109.js'), encoding='utf-8').read()}), jun_id)
    pj.reload(); loaded(pj); pj.wait_for_timeout(800)
    days = pj.evaluate(r"""(()=>{ const out=[]; DATA.itinerary.forEach(d=>{ activeDay=d.id; setTab('itin');
        const c=document.getElementById('v108Card'), S=v108Stops(d), R=v108Routes(S), real=S.filter(p=>p.kind!=='hotel');
        const legs=[...document.querySelectorAll('#v108Card .v108-leg')].map(x=>x.textContent);
        const urls=[...document.querySelectorAll('#v108Card a[href*="/maps/dir/"]')].map(a=>a.getAttribute('href'));
        const tbd=S.filter(p=>p.kind==='hotel'&&p.st&&p.st.k==='tbd'), tbdNav=tbd.some(p=>p.nav||p.mq);
        const back=c?[...c.querySelectorAll('.v108-acts > *')].map(x=>x.textContent).join('|'):'';
        const free=c&&c.classList.contains('v108-free');
        const okLegs=legs.every(t=>/直線|距離未知|搭機|搭火車/.test(t)) && legs.filter(t=>/直線/.test(t)&&!/搭/.test(t)).every(t=>(/粗估車程/.test(t)&&/不是即時路況/.test(t))||/步行可到/.test(t));
        const okUrls=urls.every(u=>u.indexOf('https://www.google.com/maps/dir/?api=1&')===0) && R.every(r=>r.n<=5 && (r.url.match(/%7C/g)||[]).length<=2);
        const tonight=u85Hotel(d), ts=tonight?v108HotelState(tonight).k:'none';
        const okBack= free ? true : (ts==='none' ? /今晚搭機返台/.test(back) : (ts==='tbd' ? /飯店待確認/.test(back) : /返回今晚飯店/.test(back)));
        out.push({d:d.id, card:!!c&&c.dataset.v108d===d.id, n:real.length, geo:real.filter(p=>p.geo).length, free, okLegs, okUrls, tbdNav, okBack, li:c?c.querySelectorAll('.v108-st').length:0, S:S.length}); });
      return out; })()""")
    bad = [x for x in days if not (x['card'] and x['okLegs'] and x['okUrls'] and not x['tbdNav'] and x['okBack'] and (x['free'] or x['li'] == x['S']))]
    ck('MP2 22 天逐日檢查：每天都有今日探索地圖且日期一致；距離都寫「直線」、車程是粗估；Google Maps 路線每段最多 5 站；飯店待確認不產生導航；返回飯店按鈕狀態正確',
       len(days) == 22 and not bad and sum(x['geo'] for x in days) >= 40 and sum(1 for x in days if x['free']) == 7, (len(days), bad[:3], sum(x['geo'] for x in days)))
    pj.evaluate("v108DayOpen=false; activeDay='d06'; setTab('itin')"); pj.wait_for_timeout(300)
    nv = pj.evaluate(r"""(()=>{ const c=document.getElementById('v108Card'), b=document.getElementById('v108Day');
      const kb=v108Geo('s:kaal'), vp=v108Geo('vishnupad'), th=v108KnownAddr('thatheri'), dg=v108KnownAddr('dungeshwari');
      const acts=[...c.querySelectorAll(':scope > .v108-acts > *')].filter(x=>x.offsetParent!==null).length;
      return {closed:!b.open, acts, hotelLegs:[...c.querySelectorAll('.v108-leg')].filter(x=>/飯店還沒有座標/.test(x.textContent)).length, note:/飯店還沒有座標，所以和飯店之間不顯示距離/.test(c.textContent),
        kb:!!kb&&kb.src==='B', vp:!!vp&&Math.abs(vp.lat-24.7774)<0.001, th:/Ghasi Tola/.test(th), dg:/Dungeshwari Hills/.test(dg), miss:!!V108_GEO.miss.dungeshwari&&!v108Geo('dungeshwari'), n:Object.keys(V108_GEO.p).length}; })()""")
    ck('MP8 V10.9：常用按鈕不用展開就看得到；和沒有座標的飯店之間不再重複顯示「距離未知」；補上 10 個地點座標與 8 個已查證地址；說法不一致的苦行山仍不放座標',
       nv['closed'] and nv['acts'] >= 3 and nv['hotelLegs'] == 0 and nv['note'] and nv['kb'] and nv['vp'] and nv['th'] and nv['dg'] and nv['miss'] and nv['n'] == 68, nv)
    pj.evaluate("activeDay='d06'; setTab('itin')"); pj.wait_for_timeout(300); pj.click('#v108Day > summary')
    pj.wait_for_function("document.getElementById('v108DayMap') && document.getElementById('v108DayMap').dataset.pins", timeout=20000)
    p06 = pj.evaluate("[+document.getElementById('v108DayMap').dataset.pins, v108Stops(DATA.itinerary.find(x=>x.id==='d06')).filter(p=>p.geo).length, document.querySelectorAll('#v108DayMap .leaflet-marker-icon').length]")
    pj.evaluate("activeDay='d08'; setTab('itin')"); pj.wait_for_function("document.getElementById('v108DayMap') && document.getElementById('v108DayMap').dataset.v108d==='d08' && document.getElementById('v108DayMap').dataset.pins", timeout=20000)
    p08 = pj.evaluate("[+document.getElementById('v108DayMap').dataset.pins, v108Stops(DATA.itinerary.find(x=>x.id==='d08')).filter(p=>p.geo).length, document.getElementById('v108Day').open, Object.keys(v108Maps).length]")
    pj.click('#v108DayMap .leaflet-marker-icon >> nth=0'); pj.wait_for_timeout(300); pop = pj.evaluate("(document.querySelector('.leaflet-popup-content')||{}).innerText||''")
    ck('MP3 打開地圖：圖釘數量等於有座標的地點；切換日期後地圖跟著換、保持打開、只留一個地圖；點圖釘有名稱和導航',
       p06[0] == p06[1] == p06[2] and p06[0] >= 4 and p08[0] == p08[1] and p08[2] and p08[3] == 1 and '導航' in pop, (p06, p08, pop[:80]))
    pj.evaluate("activeDay='d06'; setTab('itin')"); pj.wait_for_timeout(300)
    tk = pj.evaluate("(()=>{ const d=DATA.itinerary.find(x=>x.id==='d06'); const i=d.slots.findIndex(s=>/Taj Mahal/.test(s[1])); return slotKey(d,i); })()")
    pj.click('[data-v108spot="%s"]' % tk); pj.wait_for_function("document.querySelector('.v108-mini') && document.querySelector('.v108-mini').dataset.pins==='1'", timeout=20000)
    sp = pj.evaluate("(()=>{ const p=document.querySelector('.v108-sp'); return {t:p.innerText, copy:(p.querySelector('[data-v108x=copy]')||{}).dataset, share:!!p.querySelector('[data-v108x=sharep]'), gm:!!p.querySelector('a[href^=\"https://www.google.com/maps/search/?api=1&query=\"]'), nav:!!p.querySelector('a[href^=\"https://www.google.com/maps/dir/?api=1&destination=\"]')}; })()")
    pj.click('.v108-sp [data-v108x=visit]'); pj.wait_for_timeout(300); sync(pj); sync(pz)
    vj = pj.evaluate("!!STATE.done['%s']" % tk); vz = pz.evaluate("!!STATE.done['%s']" % tk)
    tlc = pj.evaluate("(document.querySelector('[id=\"v81x-%s\"] input.check')||{}).checked" % tk)
    ck('MP4 景點地圖工具：小地圖、官方網站、給司機看的英文地址、Google Maps 查看、導航、複製、分享；「已造訪」和時間軸勾選是同一筆並同步',
       'tajmahal.gov.in' in sp['t'] and 'Taj Mahal, Agra, Uttar Pradesh, India' in sp['t'] and '沒有取得' in sp['t'] and sp['copy'].get('t') == 'Taj Mahal, Agra, Uttar Pradesh, India' and sp['share'] and sp['gm'] and sp['nav'] and vj and vz and tlc,
       (sp['t'][:160], vj, vz, tlc))
    pj.click('.v108-sp [data-v108x=visit]'); pj.wait_for_timeout(200); sync(pj); sync(pz)
    pj.evaluate("setTab('map')"); pj.wait_for_function("document.getElementById('v108Full') && document.getElementById('v108Full').dataset.pins", timeout=20000)
    f0 = pj.evaluate("(()=>{ const A=v108All(); const exp=A.filter(p=>p.geo&&V108_LAYERS.some(([k])=>v108Layers[k]&&v108InLayer(p,k))).length; return {pins:+document.getElementById('v108Full').dataset.pins, exp, opt:A.filter(p=>p.optional).length, txt:document.querySelector('.view.active').textContent}; })()")
    pj.click('[data-v108layer="sacred"]'); pj.wait_for_function("document.getElementById('v108Full').dataset.pins", timeout=20000)
    pj.click('[data-v108layer="supply"]'); pj.wait_for_function("document.getElementById('v108Full').dataset.pins && document.querySelector('.v108-sup a[href*=\"near\"]')", timeout=20000)
    f1 = pj.evaluate("({layers:[...document.querySelectorAll('[data-v108layer]')].length, on:[...document.querySelectorAll('[data-v108layer].on')].map(b=>b.dataset.v108layer), sup:[...document.querySelectorAll('.v108-sup a')].map(a=>a.textContent).join('|'), tecc:/Vasant Vihar/.test(document.querySelector('.v108-sup').innerText)})")
    pj.select_option('#v108MapDay', 'd06'); pj.wait_for_function("document.getElementById('v108Full') && document.getElementById('v108Full').dataset.pins", timeout=20000)
    f2 = pj.evaluate("(()=>{ const A=v108All(); return {pins:+document.getElementById('v108Full').dataset.pins, exp:A.filter(p=>p.geo&&V108_LAYERS.some(([k])=>v108Layers[k]&&v108InLayer(p,k))).length, d06:A.filter(p=>p.geo&&(p.kind==='attr'||p.kind==='spot')&&p.days.some(x=>x.d==='d06')).length}; })()")
    pj.click('#v108Full .leaflet-marker-icon >> nth=0'); pj.wait_for_timeout(300)
    pb = pj.evaluate("[...document.querySelectorAll('.leaflet-popup-content [data-v108x=day]')].map(b=>b.dataset.v108d)")
    ck('MP5 旅行地圖：8 個圖層可切換，圖釘數量正確（含果阿可選景點）；選日期只顯示那天；生活補給用 Google Maps 搜尋地圖附近並列出駐外辦事處；有離線地圖教學',
       f0['pins'] == f0['exp'] and f0['pins'] >= 40 and f0['opt'] >= 5 and '選取自己的地圖' in f0['txt'] and '沒有座標的地點' in f0['txt'] and f1['layers'] == 8 and 'sacred' in f1['on'] and 'supply' in f1['on']
       and '醫院' in f1['sup'] and '藥局' in f1['sup'] and f1['tecc'] and f2['pins'] == f2['exp'] and f2['d06'] >= 4, (f0['pins'], f0['exp'], f1, f2))
    if pb:
        pj.click('.leaflet-popup-content [data-v108x=day] >> nth=0'); pj.wait_for_timeout(400)
    back = pj.evaluate("({tab:document.querySelector('.view.active').id, day:activeDay, open:!!(document.getElementById('v108Day')||{}).open})")
    pj.evaluate("v108Layers.supply=false; v108Layers.sacred=false; v108MapDay=''; v108View=null")
    ck('MP6 從地圖圖釘打開那天的行程：停在探險頁、日期正確、今日地圖打開（不跳回首頁）', (not pb) or (back['tab'] == 'v-itin' and back['day'] == pb[0] and back['open']), (pb, back))
    cx, px = newpage(); cx.route('**/vendor/leaflet-*/**', lambda r: r.abort()); cx.route('https://tile.openstreetmap.org/**', lambda r: r.abort())
    login(px, 'jun@example.com', 'jun-pass'); loaded(px); px.wait_for_timeout(500)
    px.evaluate("activeDay='d06'; setTab('itin')"); px.wait_for_timeout(300); px.click('#v108Day > summary'); px.wait_for_timeout(1500)
    ox = px.evaluate("({msg:(document.querySelector('#v108DayMap .v108-off')||{}).textContent||'', list:document.querySelectorAll('#v108Day .v108-st').length, nav:document.querySelectorAll('#v108Day .v108-sa a').length})")
    sw = open(os.path.join(ROOT, 'dist', 'sw.js'), encoding='utf-8').read(); pub = open(os.path.join(ROOT, 'dist', 'app-public.txt'), encoding='utf-8').read()
    ck('MP7 地圖程式或底圖載入不了時：地點清單、順序和導航照常可用並說明原因；地圖程式會存在手機；公開程式沒有座標資料',
       '載入不了' in ox['msg'] and ox['list'] >= 6 and ox['nav'] >= 5 and '/vendor/leaflet-1.9.4/leaflet.js' in sw and '27.175' not in pub and '"taj": [' not in pub and not px._errs and not pj._errs, (ox, px._errs[:2], pj._errs[:2]))
    cx.close()
    # ===== 每日深度探索（V11.0）：3/2–3/6 新行程、每日 10 區塊、體驗勾選同步、私人書寫 =====
    it = pj.evaluate(r'''(()=>{ const D=id=>DATA.itinerary.find(d=>d.id===id); const T=(id,re)=>{ const s=D(id).slots.find(x=>re.test(x[1])); return s?[s[0],s[2]]:null; };
      const r={n:DATA.itinerary.length, d08:[D('d08').slots.length,D('d08').slots[0][0],T('d08',/Kaal Bhairav/),T('d08',/Annapurna/),T('d08',/Manikarnika/)], d10:[D('d10').slots.length,T('d10',/Mangala Gauri/),T('d10',/Vishnupad/)],
        d12:[D('d12').city,T('d12',/Griddhakuta/),T('d12',/Nalanda Mahavihara/),T('d12',/Maha Shivaratri/)], d13:T('d13',/GAY/), hotels:DATA.hotels.reduce((a,h)=>a+Math.round((new Date(h.out)-new Date(h.in))/864e5),0),
        v80:V80_TEMPLES.filter(t=>t.id==='mangalagauri'||t.id==='vishnupad').every(t=>t.day==='d10'), ss:SACRED_SITES.find(s=>s.id==='t07').date, c12:DAILY_COURSE.d12.theme, c10:DAILY_COURSE.d10.theme, buf:!!DAILY_COURSE.d10_buffer,
        prac:DAILY_PRACTICE[11].title, fix:!JSON.stringify(SCRIPTURES).includes('Day 12 伽耶')};
      setItinVersion('original'); r.orig=D('d12').city; setItinVersion('optimized'); return r; })()''')
    ck('DY1 3/2–3/6 依 12/31 時間表：3/2 清晨阿西河壇、拜拉瓦上午、新增豐饒女神；3/4 途經伽耶女神廟（核心）；3/6 王舍城・那爛陀、濕婆大夜節選配；3/7 航班不變；22 天 21 晚；學習資料的日期對照一起更新，原始版也更新',
       it['n'] == 22 and it['hotels'] == 21 and it['d08'][0] == 12 and it['d08'][1] == '05:15' and it['d08'][2] == ['09:15–10:15', '*'] and it['d08'][3] and it['d08'][4][0] == '15:00–16:00'
       and it['d10'][0] == 8 and it['d10'][1] == ['15:00–16:30', '*'] and it['d10'][2][1] == '~' and '王舍城' in it['d12'][0] and it['d12'][1] == ['08:00–10:30', '*'] and it['d12'][2][1] == '*' and it['d12'][3][1] == '~'
       and it['d13'] and it['d13'][0] == '11:30–13:20' and it['v80'] and it['ss'] == '2027-03-04' and '那爛陀' in it['c12'] and '伽耶' in it['c10'] and it['buf'] and it['prac'] != '女神與濕婆的一天' and it['fix'] and '王舍城' in it['orig'], it)
    lay = pj.evaluate(r'''(()=>{ const out=[]; const ids=['.v81x-hero','#v111Sum','#v111Imp','#v108Card','.v81x-tl','#v111Exp','#v111Rs','#v111Soul','#v111Flow','#v111Spend','#v111Album','.v81x-info'];
      DATA.itinerary.forEach(d=>{ activeDay=d.id; setTab('itin'); const pos=ids.map(s=>{ const e=document.querySelector('#v-itin '+s); return e?e.getBoundingClientRect().top+scrollY:-1; });
        const ok=pos.every(p=>p>=0)&&pos.every((p,i)=>i===0||p>pos[i-1]); const x=V111[d.id]; const tiers=x?new Set(x.x.map(e=>e[0])):new Set();
        out.push({d:d.id, ok, nx:document.querySelectorAll('#v111Exp .v111-x').length, imp:document.querySelectorAll('#v111Imp > ul > li').length, q:x?x.sl.q.length:0, must:x?x.rs.must.length:0, w:document.documentElement.scrollWidth, goa:d.date>='2027-03-08'&&d.date<='2027-03-15', m:tiers.has('必')}); });
      return out; })()''')
    badl = [x for x in lay if not (x['ok'] and 5 <= x['nx'] <= 10 and x['imp'] >= 1 and x['q'] >= 3 and x['must'] >= 3 and x['w'] <= 390 and (x['goa'] or x['m']))]
    ck('DY2 22 天逐日：頁面依 1–10 順序（首圖、概要、重要提醒、地圖與時間軸、必做體驗、研究、靈魂探索、流日、花費、照片日誌），每天 5–10 項體驗、研究與 3 個以上提問；手機寬度不超出；果阿以外每天都有必做',
       len(lay) == 22 and not badl, badl[:3])
    pj.evaluate("activeDay='d12'; setTab('itin')"); pj.wait_for_timeout(300)
    xk = pj.evaluate("document.querySelector('[data-v111x]').dataset.v111x")
    pj.check('[data-v111x="%s"]' % xk); pj.wait_for_timeout(200)
    pj.click('[data-v111fav="%s"]' % xk); pj.click('[data-v111xn="%s"]' % xk); pj.fill('[data-v111note="%s"]' % xk, '靈鷲山心得測試'); pj.wait_for_timeout(200)
    pj.click('[data-v111dep="d12|10"]'); pj.wait_for_timeout(200); rs10 = pj.inner_text('#v111Rs')
    pj.click('#v111Soul details > summary'); pj.fill('#v111Soul textarea[data-jw="jun"][data-jk="free"]', '均大私人書寫測試'); pj.fill('#v111Soul textarea[data-jw="shared"][data-jk="dialogue"]', '共同對話測試'); pj.wait_for_timeout(1200)
    zcan = pj.evaluate("!!document.querySelector('#v111Soul textarea[data-jw=\"zi\"]')")
    sync(pj); sync(pz); pz.evaluate("activeDay='d12'; setTab('itin')"); pz.wait_for_timeout(300)
    zs = pz.evaluate("(()=>({done:!!STATE.done['%s'], fav:!!(STATE.fav||{})['%s'], note:(STATE.xNote||{})['%s']||'', jun:((jStore().jun||{})['2027-03-06']||{}).free||'', dia:((jStore().shared||{})['2027-03-06']||{}).dialogue||'', box:(document.querySelector('[data-v111x=\"%s\"]')||{}).checked}))()" % (xk, xk, xk, xk))
    ck('DY3 體驗勾選、心得兩台同步；收藏各自保存；研究可切換 10 分鐘版（含問導遊）；均大的自由書寫只在均大的空間，共同對話兩人都看得到',
       zs['done'] and zs['box'] and not zs['fav'] and zs['note'] == '靈鷲山心得測試' and zs['jun'] == '' and zs['dia'] == '共同對話測試' and not zcan and '問導遊' in rs10 and pj.evaluate("!!STATE.fav['%s']" % xk), (zs, zcan, rs10[:60]))
    mv = pj.evaluate(r'''(()=>{ const o=(v110OldIds.d08||[]).find(x=>/Kaal Bhairav/.test(x.text)&&!/09:15/.test(x.text)); if(!o) return {o:null};
      const d=DATA.itinerary.find(x=>x.id==='d08'); const i=d.slots.findIndex(s=>/Kaal Bhairav/.test(s[1])); const nk=slotKey(d,i); if(o.id===nk) return {same:true};
      STATE.done[o.id]=true; delete STATE.done[nk]; const n=v110MoveChecks(); return {n, moved:!!STATE.done[nk], kept:!!STATE.done[o.id]}; })()''')
    pub11 = pj.evaluate("fetch('/app-public.txt',{cache:'no-store'}).then(r=>r.text())")
    priv11 = pj.evaluate("[(FLIGHTS_V72.find(f=>f.dep.code==='GAY')||{}).no, ...DATA.hotels.filter(h=>/Bodh|Varanasi|瓦拉納西|菩提伽耶/.test(h.city+h.en)).map(h=>String(h.en||'')).filter(x=>x.length>=8)]")
    ck('DY4 舊時段的勾選依地點搬到新時段（舊紀錄保留）；新地點座標與私人飯店名稱不在公開程式；沒有程式錯誤',
       (mv.get('same') or (mv.get('moved') and mv.get('kept'))) and '25.00167' not in pub11 and len(priv11) >= 2 and all(x and x not in pub11 for x in priv11) and not pj._errs and not pz._errs, (mv, len(priv11), pj._errs[:2], pz._errs[:2]))
    # ===== 景點深度頁（V11.1） =====
    pl = pj.evaluate(r'''(()=>{ const out=[]; DATA.itinerary.slice(0,13).forEach(d=>d.slots.forEach((s,i)=>{ const c=v112Ctx(d.id,i); if(!c) return; v112Cur={d:d.id,i}; const h=v112Page();
        const need=['重要程度','建議停留','Google Maps 導航','已造訪','收藏','拍照','必做體驗','歷史背景','可以問導遊','相關學習','我的紀錄'];
        out.push({d:d.id,id:c.id,ok:need.every(x=>h.includes(x)), pic:/<img/.test(h)||/原創示意插畫（不是實景照片）/.test(h), myth:!/神話傳說/.test(h)||/宗教傳說，不是史實/.test(h)}); })); return out; })()''')
    badp = [x for x in pl if not (x['ok'] and x['pic'] and x['myth'])]
    ck('PL1 2/23–3/7 行程裡每個景點都有深度頁：名稱、照片或標明「不是實景照片」的原創插畫、重要程度、建議停留、歷史、必做、問導遊、導航、相關學習、我的紀錄；神話標示為宗教傳說',
       len(set(x['id'] for x in pl)) >= 55 and not badp, (len(pl), badp[:3]))
    pj.evaluate("activeDay='d10'; setTab('itin')"); pj.wait_for_timeout(300)
    mg = pj.evaluate("(()=>{ const d=DATA.itinerary.find(x=>x.id==='d10'); return d.slots.findIndex(s=>/Mangala Gauri/.test(s[1])); })()")
    pj.click('.v81x-tl [data-v112pl="d10|%d"]' % mg); pj.wait_for_selector('.v112-hd'); pg1 = pj.inner_text('.v112')
    pj.click('[data-v112done]'); pj.click('[data-v112fav]'); pj.fill('[data-v112note]', '女神廟筆記測試'); pj.wait_for_timeout(300)
    mk = pj.evaluate("slotKey(DATA.itinerary.find(x=>x.id==='d10'),%d)" % mg)
    sync(pj); sync(pz)
    z2 = pz.evaluate("({done:!!STATE.done['%s'], fav:!!(STATE.fav||{})['pl:mangala-gauri'], note:(STATE.plNote||{})['mangala-gauri']||''})" % mk)
    pj.evaluate("siteDetailHtml=typeof siteDetail==='function'?siteDetail('t07'):''"); back = pj.evaluate("siteDetailHtml.includes('在這趟行程中') && siteDetailHtml.includes('data-v112pl=\"d10|%d\"')" % mg)
    ck('PL2 從 3/4 時間軸打開 Mangala Gauri 深度頁；「已造訪」就是時間軸那一格的勾選並同步；收藏各自保存；筆記兩人共用；神聖場域導覽頁能連回這個景點',
       'Mangala Gauri' in pg1 and z2['done'] and not z2['fav'] and z2['note'] == '女神廟筆記測試' and back and not pj._errs and not pz._errs, (z2, back, pj._errs[:2]))
    pj.click('[data-v112done]'); pj.wait_for_timeout(200); sync(pj); sync(pz)
    # ===== 行程調整工具（V11.2）=====
    base_cf = pj.evaluate("DATA.itinerary.filter(d=>v113Conflicts(d).list.length).map(d=>d.id)")
    cf = pj.evaluate(r'''(()=>{ STATE.custom=STATE.custom||{}; const keep=JSON.stringify(STATE.custom.d06||[]); STATE.custom.d06=(STATE.custom.d06||[]).concat([{t:'09:00–10:00',text:'測試：多看一次泰姬瑪哈陵'}]);
      const d=DATA.itinerary.find(x=>x.id==='d06'); const r1=v113Conflicts(d).list; activeDay='d06'; setTab('itin'); const ui=(document.querySelector('#v111Imp .v113-cf')||{}).textContent||''; const pill=!!document.querySelector('.v81x-tl .v81x-pill.pend');
      const fri={...d, date:'2027-03-05'}; const r2=v113Conflicts(fri).list; STATE.custom.d06=JSON.parse(keep); setTab('itin'); return {r1, ui, pill, r2, after:v113Conflicts(d).list.length}; })()''')
    ck('AJ1 時間衝突提醒：原本 22 天沒有衝突；加一個和既有活動重疊的自訂時段，重要提醒與時間軸都會標出；泰姬瑪哈陵排在週五會提醒休館（待當地確認）；移除後提醒消失',
       base_cf == [] and any('時間重疊' in x and '自訂時段' in x for x in cf['r1']) and '時間重疊' in cf['ui'] and cf['pill'] and any('週五休館' in x for x in cf['r2']) and cf['after'] == 0, cf)
    pj.evaluate("activeDay='d08'; setTab('itin')"); pj.wait_for_timeout(300)
    lk = pj.evaluate("(()=>{ const d=DATA.itinerary.find(x=>x.id==='d08'); const i=d.slots.findIndex(s=>/Annapurna/.test(s[1])); return {i, k:slotKey(d,i)}; })()")
    pj.click('[data-v113lock="%s"]' % lk['k']); pj.wait_for_timeout(300)
    lockui = pj.evaluate("(()=>{ const li=document.querySelector('[id=\"v81x-%s\"]'); return {pill:li.textContent.includes('已鎖定'), btn:li.querySelector('[data-v113lock]').getAttribute('aria-pressed')}; })()" % lk['k'])
    sync(pj); sync(pz)
    rows = pz.evaluate("(()=>{ const d=DATA.itinerary.find(x=>x.id==='d08'); const pv=p0Rows(d,60,{},null); const a=pv.rows.find(r=>r.i===%d), b=pv.rows.find(r=>r.i===%d); return {zl:!!(STATE.slotLock||{})['%s'], aLocked:a.locked, aMoved:!!a.moved, bMoved:!!b.moved}; })()" % (lk['i'], lk['i'] + 1, lk['k']))
    ck('AJ2 活動鎖定：3/2 豐饒女神廟鎖定時間後，時間軸顯示「已鎖定」，另一支手機同步；延誤 60 分鐘預覽時它不移動，後面的活動照常往後',
       lockui['pill'] and lockui['btn'] == 'true' and rows['zl'] and rows['aLocked'] and not rows['aMoved'] and rows['bMoved'], (lockui, rows))
    pj.click('[data-v113lock="%s"]' % lk['k']); pj.wait_for_timeout(200)
    pj.click('[data-v113share="d08"]'); pj.wait_for_selector('#v113Txt'); sh = pj.inner_text('#v113Txt')
    t13 = pj.evaluate("v113ShareText(DATA.itinerary.find(d=>d.id==='d13'))")
    pj.evaluate("setTab('sub',{sub:'itincmp'})"); pj.wait_for_timeout(300); cmp_ = pj.inner_text('#v-sub') if pj.query_selector('#v-sub') else pj.inner_text('body')
    ck('AJ3 中英文行程：3/2 有英文景點名稱（Assi Ghat、Kashi Vishwanath）與中文、必做標記；3/7 航班時間正確；原始版／調整版比較頁列出不同的日期並可切換',
       'Day 08' in sh and 'Assi Ghat' in sh and 'Kashi Vishwanath' in sh and '阿西河壇' in sh and '★ Must' in sh and 'Varanasi' in sh and '@@' not in sh
       and '11:30–13:20' in t13 and 'Flight:' in t13 and '原始版與調整版比較' in cmp_ and '有 ' in cmp_ and '使用原始版' in cmp_ and not pj._errs, (sh[:200], cmp_[:120], pj._errs[:2]))
    # ===== 餐廳收藏（V11.3）=====
    pj.evaluate("STATE.expenses.push({id:'e_rs1',kind:'spend',cat:'餐飲',name:'Test Thali House',date:'2027-03-03',time:'13:10',city:'鹿野苑',amount:800,cur:'INR',twd:300,paid:true,payer:'共同資金',owner:'shared',method:'現金'}); saveState(); setTab('sub',{sub:'expenses'})")
    pj.wait_for_timeout(300); pj.click('[data-v114fromexp="e_rs1"]'); pj.wait_for_selector('#v114Form')
    pre = pj.evaluate("[v114n.value, v114d.value, v114c.value, v114m.value, v114e.value]")
    pj.fill('#v114di', '素食 Thali'); pj.select_option('#v114v', '素食友善'); pj.check('#v114Form input[name=again]'); pj.click('#v114Form button[type=submit]'); pj.wait_for_timeout(400)
    rid = pj.evaluate("Object.values(STATE.restos).find(x=>x.expId==='e_rs1').id")
    pj.click('[data-v114rate="%s|jun|5"]' % rid); pj.wait_for_timeout(200)
    zbtn = pj.evaluate("!!document.querySelector('[data-v114rate=\"%s|zi|3\"]')" % rid)
    sync(pj); sync(pz); pz.evaluate("setTab('sub',{sub:'restos'})"); pz.wait_for_timeout(300)
    pz.click('[data-v114rate="%s|zi|3"]' % rid); pz.wait_for_timeout(200); sync(pz); sync(pj)
    rs = pj.evaluate("(()=>{ const x=STATE.restos['%s']; return {name:x.name, city:x.city, again:x.again, veg:x.veg, j:v114Rate('%s','jun'), z:v114Rate('%s','zi')}; })()" % (rid, rid, rid))
    ck('RS1 餐廳收藏：從記帳的餐飲紀錄一鍵加入（帶入名稱、日期、城市、那筆花費）；兩人各自評分、互不覆蓋並同步；登入時只能評自己的分數',
       pre == ['Test Thali House', '2027-03-03', '鹿野苑', '午餐', 'e_rs1'] and rs['again'] and rs['veg'] == '素食友善' and rs['j'] == 5 and rs['z'] == 3 and not zbtn, (pre, rs, zbtn))
    pj.evaluate("setTab('sub',{sub:'restos'})"); pj.wait_for_timeout(300)
    pj.click('[data-v114f="again"]'); pj.wait_for_timeout(200); fa = pj.evaluate("document.querySelectorAll('.v114-c').length")
    pj.once('dialog', lambda d: d.accept()); pj.click('[data-v114del="%s"]' % rid); pj.wait_for_timeout(300)
    gone = pj.evaluate("({card:!!document.getElementById('v114-%s'), trash:document.body.innerText.includes('最近刪除（1）')})" % rid)
    pj.click('details:has([data-v114undo]) > summary'); pj.click('[data-v114undo="%s"]' % rid); pj.wait_for_timeout(300); back = pj.evaluate("!!document.getElementById('v114-%s') && !STATE.restos['%s'].del" % (rid, rid))
    pj.evaluate("activeDay='d09'; setTab('itin')"); pj.wait_for_timeout(300); dayl = pj.inner_text('#v111Spend')
    ck('RS2 篩選「想再去」；刪除先放到「最近刪除」，可以復原；3/3 每日頁「今日花費」列出當天的餐廳；沒有程式錯誤',
       fa == 1 and not gone['card'] and gone['trash'] and back and 'Test Thali House' in dayl and not pj._errs and not pz._errs, (fa, gone, back, pj._errs[:2]))
    # ===== 回收區（V11.4）=====
    pj.evaluate("setTab('sub',{sub:'expenses'})"); pj.wait_for_timeout(300)
    pj.click('[data-v80exp="del|e_rs1"]'); pj.wait_for_timeout(150); pj.click('[data-v80exp="del|e_rs1"]'); pj.wait_for_timeout(300)
    tj = pj.evaluate("({gone:!STATE.expenses.some(x=>x.id==='e_rs1'), tr:Object.values(STATE.trash||{}).filter(x=>x.kind==='expenses'&&x.data.id==='e_rs1').map(x=>x.id)})")
    sync(pj); sync(pz); pz.evaluate("setTab('sub',{sub:'trash'})"); pz.wait_for_timeout(300); ztxt = pz.inner_text('#v-sub')
    pz.click('[data-v115undo="%s"]' % (tj['tr'][0] if tj['tr'] else 'x')); pz.wait_for_timeout(300); sync(pz); sync(pj)
    tb = pj.evaluate("({back:STATE.expenses.some(x=>x.id==='e_rs1'), left:Object.values(STATE.trash||{}).filter(x=>x.data&&x.data.id==='e_rs1').length})")
    pj.evaluate("setTab('sub',{sub:'datasafety'})"); pj.wait_for_timeout(200); ent = pj.evaluate("!!document.querySelector('#v115Entry')")
    ck('TR1 回收區：均大刪除一筆記帳 → 放進回收區並同步；姿大在回收區按「復原」→ 兩支手機都回到記帳、回收區清掉；資料安全中心有入口',
       tj['gone'] and len(tj['tr']) == 1 and 'Test Thali House' in ztxt and tb['back'] and tb['left'] == 0 and ent and not pj._errs and not pz._errs, (tj, tb, ent, pz._errs[:2]))
    # ===== 旅行相簿搜尋、複習卡片（V11.5）=====
    PNG1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    pj.evaluate("(async(P)=>{ await mediaLoad().catch(()=>{}); const xi=V111.d08.x[0]; const xk='x:d08:'+slotHash(xi[1]); const mk=(id,t,date,site,note)=>({id,title:t,author:'均大',src:'',license:MEDIA_LICENSES[0],date,site,note,data:P,w:1,h:1,created:new Date().toISOString()}); await mediaSave(mk('ga1','晨祭','2027-03-02','exp:'+xk,'')); await mediaSave(mk('ga2','','2027-03-03','resto:'+Object.keys(STATE.restos)[0],'')); await mediaSave(mk('ga3','菩提樹','2027-03-05','pla:mahabodhi','')); })", PNG1)
    pj.evaluate("v116={q:'',date:'',city:'',type:'all',sel:null,del:null}; setTab('sub',{sub:'album'})"); pj.wait_for_timeout(400)
    g0 = pj.evaluate("document.querySelectorAll('#v116Grid button').length")
    pj.fill('#v116Q', 'Thali'); pj.wait_for_timeout(500); g1 = pj.evaluate("document.querySelectorAll('#v116Grid button').length")
    pj.click('[data-v116clear]'); pj.wait_for_timeout(200); pj.select_option('#v116Date', '2027-03-05'); pj.wait_for_timeout(300); g2 = pj.evaluate("document.querySelectorAll('#v116Grid button').length")
    pj.click('#v116Grid button >> nth=0'); pj.wait_for_timeout(200); gv = pj.inner_text('#v116View')
    pj.click('[data-v116del="ga3"]'); pj.wait_for_timeout(150); pj.click('[data-v116del="ga3|yes"]'); pj.wait_for_timeout(400); g3 = pj.evaluate("mediaCache.some(x=>x.id==='ga3')")
    ck('GA1 旅行相簿：集中顯示景點、今日體驗、餐廳的照片；用文字（餐廳名）、日期篩選；點開看大圖與那天、景點的連結；刪除要再確認一次',
       g0 >= 3 and g1 == 1 and g2 == 1 and '摩訶菩提寺' in gv and '打開那天行程' in gv and not g3 and not pj._errs, (g0, g1, g2, gv[:80], g3))
    pj.evaluate("activeDay='d12'; setTab('itin')"); pj.wait_for_timeout(300); pj.click('[data-v117day="d12"]'); pj.wait_for_selector('#v117Card')
    c1 = pj.evaluate("v117.cur"); pj.click('[data-v117^="flip|"]'); pj.wait_for_timeout(150); ans = pj.inner_text('#v117Card'); pj.click('[data-v117^="ok|"]'); pj.wait_for_timeout(300)
    sync(pj); sync(pz)
    cz = pz.evaluate("(()=>{ const k='%s'; return {jun:!!(STATE.cardRev||{})[k+'|jun'], zi:!!(STATE.cardRev||{})[k+'|zi'], deck:v117Deck().length, zrec:v117Rec(k)}; })()" % c1)
    ck('CD1 複習卡片：行程每天都有問答卡（每日課程測驗＋研究必學重點）；看答案、按「記得了」排入下次複習；均大的進度同步但不算進姿大的進度',
       cz['deck'] >= 80 and '427' in ans and cz['jun'] and not cz['zi'] and cz['zrec'] is None and not pj._errs and not pz._errs, (cz, ans[:60]))
    # ===== 靈魂覺醒之書第四批、學習內容的日期對照（V11.6）=====
    sb = pj.evaluate(r'''(()=>{ const n=SOUL_SYSTEMS.reduce((a,s)=>a+s.articles.length,0); const min=Math.min(...SOUL_SYSTEMS.map(s=>s.articles.length));
      const d=SOUL_SYSTEMS.flatMap(s=>s.articles.filter(a=>/d$/.test(a.id))).map(a=>({id:a.id,w:a.sections.reduce((b,y)=>b+cjkCount(y.p),0)}));
      const J=JSON.stringify([SOUL_SYSTEMS,SOUL_JOURNEY,DEITY_PAGES,MYTHS,TL_FULL,SCRIPTURES]);
      soulSys='s04'; soulArt='s04d'; flowTab='soul'; setTab('sub',{sub:'flow'}); const page=document.body.innerText;
      return {n,min,d,stale:/Day 12 ?(的)?(伽耶|薩蒂)|3\/6 ?伽耶|Day 12 在伽耶/.test(J), shiv:J.includes('2027 年是 3 月 6 日'), page:page.includes('濕婆大夜節：守夜、斷食與林伽')}; })()''')
    ck('SB1 靈魂覺醒之書新增 12 篇（每個系統 4 篇、共 48 篇，每篇 600 字以上、9 個段落）；學習內容裡「3/6 伽耶」「Day 12 伽耶」等舊日期都已改成新行程；新文章能在頁面打開',
       sb['n'] >= 48 and sb['min'] >= 4 and len(sb['d']) == 12 and all(x['w'] >= 600 for x in sb['d']) and not sb['stale'] and sb['shiv'] and sb['page'] and not pj._errs, sb)
    pj.click('nav button[data-go="home"]'); pj.wait_for_timeout(300)
    for p_, nm in ((pj, '均大'), (pz, '姿大'), (p2, '第二台')):
        ck('U3 %s：沒有程式錯誤' % nm, not p_._errs, p_._errs[:3])
    # ===== 四、公開模式（不用登入） =====
    sql("update app_settings set value='true'::jsonb where key='public_mode'")
    cg, pg = newpage(); pg.goto(BASE); loaded(pg); sync(pg)
    ck('G1 公開模式：打開網址直接進入 App，不用登入、不用選人', pg.evaluate("APP_VERSION") == 'V9.0-b1' and pg.query_selector('#jzLogin') is None)
    pg.evaluate("setTab('sub',{sub:'settings'})"); pg.wait_for_timeout(300)
    ck('J6 公開模式時，設定頁的隱私說明會寫出「不用登入也能進入」', '不用登入也能進入' in pg.evaluate("(document.querySelector('#v81About')||{}).innerText||''"))
    ck('G2 訪客看得到共同資料與兩人的日誌', pg.evaluate("STATE.expenses.some(x=>/^off-/.test(x.id)) && STATE.flowJournal.jun.d01==='均大的私人流日' && STATE.flowJournal.zi.d02==='姿大的私人流日'"))
    ck('G3 狀態列顯示「公開」「訪客」與「換人」', all(t in pg.inner_text('#jzSync') for t in ('公開', '訪客', '換人')), pg.inner_text('#jzSync'))
    mut(pg, "STATE.expenses.push({id:'t-guest',name:'訪客新增',twd:7}); STATE.flowJournal.zi.d09='訪客寫在姿大的日誌'"); sync(pg); sync(pz)
    ck('G4 不用登入新增的花費：同步到姿大的帳號', pz.evaluate("STATE.expenses.some(x=>x.id==='t-guest')"))
    ck('G5 訪客寫在姿大日誌的內容：進姿大的空間，姿大收得到', sql("select s.slug from records r join spaces s on s.id=r.space_id where data->>'v'='訪客寫在姿大的日誌'") == [{'slug': 'zi'}] and pz.evaluate("STATE.flowJournal.zi.d09") == '訪客寫在姿大的日誌')
    ck('G6 不用登入也不能改私人內容（星盤、文章）', pg.evaluate("JZ_CLOUD.sb.rpc('save_record',{p_space:JZ_CLOUD.shared.id,p_collection:'content:code',p_key:'X',p_data:{t:'x'},p_base_version:0}).then(r=>!!r.error)"))
    pg.click('#jzLogout'); pg.wait_for_function("document.body.innerText.includes('這支手機是誰在用')")
    pg.click('[data-person=zi]'); loaded(pg); sync(pg)
    ck('G7 按「換人」可以指定姿大', '姿大' in pg.inner_text('#jzSync') and pg.evaluate("STATE.flowJournal.zi.d02") == '姿大的私人流日')
    pg.reload(); loaded(pg)
    ck('G8 重新打開：記得是姿大，不會再問', '姿大' in pg.inner_text('#jzSync'))
    pg.click('#jzSyncBtn'); pg.wait_for_selector('#jzSyncPanel .jz-sheet'); pg.screenshot(path='/tmp/jz_guest_panel.png'); pg.click('#jzSyncPanel [data-jz=close]')
    ck('G9 沒有程式錯誤', not pg._errs, pg._errs[:3])
    cg.close()
    api('/__test/anon', {'on': False})
    cg, pg = newpage(); pg.goto(BASE); pg.wait_for_selector('#jzLogin')
    ck('G10 「不用登入」的設定沒開時：改顯示登入畫面並說明', '還沒完成' in pg.inner_text('#jzBoot'))
    cg.close(); api('/__test/anon', {'on': True})
    sql("update app_settings set value='false'::jsonb where key='public_mode'")
    cg, pg = newpage(); pg.goto(BASE); pg.wait_for_selector('#jzLogin')
    ck('G11 關閉公開模式：回到要登入', '不用登入' not in pg.inner_text('#jzBoot'))
    cg.close()
    over = {}
    for w in (320, 390, 768):
        c, p = newpage(w, 800); login(p, 'zi@example.com', 'zi-pass'); loaded(p)
        p.click('#jzSyncBtn'); p.wait_for_selector('#jzSyncPanel .jz-sheet')
        over[w] = p.evaluate("document.documentElement.scrollWidth>innerWidth+1 || [...document.querySelectorAll('#jzSync *,#jzSyncPanel *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)")
        if w == 390:
            small = p.evaluate("[...document.querySelectorAll('#jzSyncPanel button')].filter(b=>b.getBoundingClientRect().height<44).length")
            p.screenshot(path='/tmp/jz_panel.png')
            p.click('#jzSyncPanel [data-jz=close]'); p.screenshot(path='/tmp/jz_bar.png')
        c.close()
    ck('W1 狀態列與同步面板：320／390／768 寬度沒有超出', not any(over.values()), over)
    lov, lsmall = {}, 0
    for w in (320, 375, 390, 430, 768, 1440):
        c, p = newpage(w, 900); p.goto(BASE); p.wait_for_selector('#jzLogin')
        lov[w] = p.evaluate("document.documentElement.scrollWidth>innerWidth+1 || [...document.querySelectorAll('#jzBoot *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)")
        lsmall += p.evaluate("[...document.querySelectorAll('#jzBoot input:not([type=checkbox])')].filter(i=>parseFloat(getComputedStyle(i).fontSize)<16).length")
        c.close()
    ck('W3 登入畫面 320–1440 六種寬度沒有超出', not any(lov.values()), lov)
    ck('W4 登入輸入框字級 ≥16px（iPhone 不會自動放大）', lsmall == 0, lsmall)
    ck('W2 面板按鈕高度 ≥ 44px', small == 0, small)

    # ===== 五、加入主畫面與離線 =====
    co, po = newpage(); login(po, 'jun@example.com', 'jun-pass'); loaded(po)
    man = po.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json())")
    ck('H1 加入主畫面：manifest 有名稱、獨立視窗、主題色、192 與 512 圖示', man.get('display') == 'standalone' and man.get('short_name') and {'192x192', '512x512'} <= {i['sizes'] for i in man['icons']} and po.evaluate("!!document.querySelector('link[rel=apple-touch-icon]')"), man.get('short_name'))
    po.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(r=>!!r.active)", timeout=30000)
    po.reload(); loaded(po)
    po.wait_for_function("caches.keys().then(ks=>ks.some(k=>k.startsWith('jz-core-')))")
    core = po.evaluate("caches.keys().then(ks=>caches.open(ks.find(k=>k.startsWith('jz-core-')))).then(c=>c.keys()).then(a=>a.map(r=>new URL(r.url).pathname))")
    ck('H2 網站本身已存在手機（服務工作程式運作中）', po.evaluate("!!navigator.serviceWorker.controller") and '/app-public.txt' in core and '/boot.js' in core, len(core))
    po.wait_for_function("caches.open('jz-photos-v1').then(c=>c.keys()).then(a=>a.length>=100)", timeout=60000)
    ck('H3 內建景點照片也存在手機（離線可看）', po.evaluate("caches.open('jz-photos-v1').then(c=>c.keys()).then(a=>a.length)") >= 100)
    ck('H4 私人內容存了一份在這台手機（離線開啟用）', po.evaluate("new Promise(ok=>{const r=indexedDB.open('jz-boot');r.onsuccess=()=>{const g=r.result.transaction('kv').objectStore('kv').get('last');g.onsuccess=()=>ok(!!(g.result&&g.result.code&&Object.keys(g.result.code).length>20))}})"))
    po.wait_for_function("caches.open('jz-photos-v1').then(c=>c.match('/vendor/jsQR-1.4.0.js')).then(m=>!!m)", timeout=30000)
    co.set_offline(True)
    po.reload(); loaded(po)
    ck('H5 沒有網路也能打開：從手機上的存檔開啟，私人內容與首頁都在', po.evaluate("window.JZ_CLOUD.offline===true && typeof ASTRO_LAYER!=='undefined' && !!document.querySelector('#v-home .u83-m4')") and po.is_visible('#jzOffNote'))
    mut(po, "STATE.expenses.push({id:'t-offline-chai',date:'2027-02-24',city:'德里',name:'離線測試奶茶',cat:'餐飲',cur:'INR',amount:30,twd:12,payer:'jun',paid:true})")
    po.wait_for_timeout(800)
    ck('H6 離線新增花費：先存在手機，狀態顯示離線待同步', '離線' in text(po) and len(sql("select 1 from records where collection='st:expenses' and record_key='t-offline-chai'")) == 0, text(po))
    qr_b64 = base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'test_ticket_qr.png'), 'rb').read()).decode()
    po.evaluate("""(b)=>{ const bin=atob(b), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return docsLoad().then(()=>v80AddDoc(new File([u],'ticket.png',{type:'image/png'}),{title:'離線測試電子票',cat:'電子機票',date:'2027-02-23',who:'both'})); }""", qr_b64)
    po.evaluate("v102Date='2027-02-23'; setTab('sub',{sub:'todaytix'})"); po.wait_for_timeout(500)
    po.click('.v102-doc [data-v102qr="1"]'); po.wait_for_function("!!document.getElementById('v102Qr') || /找不到|還沒存到/.test((document.getElementById('v102Hint')||{}).textContent||'')", timeout=15000)
    qr_ok = po.evaluate("(()=>{ const c=document.getElementById('v102Qr'); return !!c && c.width>=900 && document.getElementById('v102Img').hidden; })()")
    po.click('[data-v102v="close"]'); po.wait_for_timeout(200)
    ck('TK2 沒有網路時：今日票券打得開，電子票能全螢幕，QR Code 能找出來並放大（工具程式已存在手機）', qr_ok and not po.evaluate("!!document.getElementById('v102V')") and not po._errs, (qr_ok, po._errs[:2]))
    co.set_offline(False); po.evaluate("dispatchEvent(new Event('online'))"); po.wait_for_timeout(500); st = sync(po)
    ck('H7 恢復網路後自動上傳到雲端', len(sql("select 1 from records where collection='st:expenses' and record_key='t-offline-chai'")) == 1, st.get('short') if isinstance(st, dict) else st)
    ck('H8 離線與恢復過程沒有程式錯誤', not po._errs, po._errs[:3])
    co.close()
    cn, pn = newpage(); cn.set_offline(True)
    try: pn.goto(BASE, timeout=8000)
    except Exception: pass
    try: has_home = pn.evaluate("!!document.querySelector('#v-home')")
    except Exception: has_home = False
    ck('H9 從沒開過的手機在沒網路時：不會假裝能用（瀏覽器顯示無法連線）', not has_home)
    cn.close()

    # ===== 六、即時天氣、空氣品質與參考匯率（外部服務用測試回應代替，不連真正的網站） =====
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import mock_live as ML
    def livectx(fail=False):
        c = br.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); ML.install(c, fail)
        p = c.new_page(); p._errs = []; p.on('pageerror', lambda e: p._errs.append(str(e))); p.set_default_timeout(30000)
        login(p, 'jun@example.com', 'jun-pass'); loaded(p); return c, p
    ML.SEEN.clear(); cl, pl = livectx()
    pl.wait_for_function("(document.querySelector('.v94-home')||{}).innerText && document.querySelector('.v94-home').innerText.includes('AQI')")
    hc = pl.inner_text('.v94-home')
    ck('T1 首頁顯示德里現在的天氣、AQI 與查詢時間', '德里' in hc and '20°' in hc and 'AQI 165' in hc and '查詢於' in hc, hc)
    pl.click('.v94-home'); pl.wait_for_selector('[data-v94="now"] .v94-city')
    nw = pl.inner_text('[data-v94="now"]')
    ck('T2 天氣頁：標示來源、資料時間、模型估算不是測站', all(k in nw for k in ('Open-Meteo', '印度 13:45', '不是地面測站', 'AQI 165', '查詢於')), nw[:300])
    d1, d2 = pl.text_content('[data-v94day="2027-02-23"]'), pl.text_content('[data-v94day="2027-03-10"]')
    ck('T3 預報範圍內的日子顯示預報；範圍外明白寫「還沒有預報」，不顯示任何數字', '12–28°C' in d1 and 'AQI 最高' in d1 and '還不在預報範圍' in d2 and '°C' not in d2, (d1[:120], d2[:120]))
    hosts = {urllib.parse.urlparse(u).netloc for u in ML.SEEN}
    keys = set(); [keys.update(urllib.parse.parse_qs(urllib.parse.urlparse(u).query).keys()) for u in ML.SEEN]
    ck('T4 只連三個公開服務，只送城市座標與查詢項目（沒有姓名、信箱或其他個人資料）', hosts <= {'api.open-meteo.com', 'air-quality-api.open-meteo.com', 'open.er-api.com'} and keys <= {'latitude', 'longitude', 'timezone', 'current', 'daily', 'hourly', 'forecast_days'} and not any(('@' in u or 'jun' in u or 'zi' in u.split('?')[-1]) for u in ML.SEEN), (hosts, keys))
    n0 = len(ML.SEEN); pl.evaluate("setTab('home')"); pl.wait_for_timeout(600)
    ck('T5 一小時內再打開首頁不會重複查詢', len(ML.SEEN) == n0, len(ML.SEEN) - n0)
    exp0 = pl.evaluate("JSON.stringify(STATE.expenses)")
    pl.evaluate("setTab('sub',{sub:'expenses'})"); pl.wait_for_selector('[data-v94="fx"] .v94-fx')
    fx = pl.inner_text('[data-v94="fx"]')
    ck('T6 匯率：顯示最新市場參考價、資料更新時間與來源', 'NT$0.3552' in fx and 'NT$33.03' in fx and '資料更新' in fx and 'Exchange Rate API' in fx, fx[:200])
    pl.click('[data-v94act="fx-apply"]'); pl.wait_for_timeout(400)
    st = pl.evaluate("({r:STATE.rates, d:STATE.ratesDate, l:(STATE.rateLog||[]).slice(-1)[0], inp:document.getElementById('rateINR').value})")
    ck('T7 一鍵套用：參考匯率與日期更新，並留下來源紀錄', st['r']['INR'] == 0.3552 and st['r']['USD'] == 33.03 and st['d'] and 'ExchangeRate-API' in (st['l'] or {}).get('src', '') and st['inp'] == '0.3552', st)
    ck('T8 套用新匯率後，已經記下的花費一筆都沒變', pl.evaluate("JSON.stringify(STATE.expenses)") == exp0)
    sync(pl)
    ck('T9 查到的天氣只存在這台手機，沒有寫進雲端', pl.evaluate("!!localStorage.getItem('jz-live-v1') && !JSON.stringify(STATE).includes('Open-Meteo')") and len(sql("select 1 from records where data::text like '%Open-Meteo%'")) == 0)
    ML.install(cl, fail=True); pl.evaluate("setTab('sub',{sub:'weather'})"); pl.wait_for_selector('[data-v94="now"] .v94-city')
    pl.click('[data-v94act="wx"]'); pl.wait_for_function("(()=>{ const t=document.querySelector('[data-v94=now]').innerText; return t.includes('查到的資料') && !t.includes('正在查詢'); })()")
    nw2 = pl.inner_text('[data-v94="now"]')
    ck('T10 查詢失敗時：保留上次的資料並註明是幾點查的', '20°C' in nw2 and '查詢於' in nw2 and ('失敗' in nw2 or '網路' in nw2), nw2[:200])
    ck('T11 過程中沒有程式錯誤', not pl._errs, pl._errs[:3]); cl.close()
    cf, pf = livectx(fail=True); pf.evaluate("setTab('sub',{sub:'weather'})")
    pf.wait_for_function("document.querySelector('[data-v94=now]') && /失敗|網路|逾時/.test(document.querySelector('[data-v94=now]').innerText)")
    nw3 = pf.inner_text('[data-v94="now"]')
    pf.evaluate("setTab('home')"); pf.wait_for_selector('.v94-home', state='attached'); pf.wait_for_timeout(300)
    chip_hidden = pf.evaluate("document.querySelector('.v94-home').hidden && !/°|AQI/.test(document.querySelector('.v94-home').textContent)")
    ck('T12 從沒查到過又連不上時：明說查不到，不顯示任何溫度或 AQI（首頁也不顯示）', '°C' not in nw3 and not re.search(r'AQI \d', nw3) and '目前沒有天氣可顯示' in nw3 and chip_hidden, nw3[:200])
    cf.set_offline(True); pf.evaluate("setTab('sub',{sub:'expenses'})"); pf.wait_for_selector('[data-v94="fx"]'); pf.wait_for_timeout(300)
    ck('T13 沒有網路時匯率區明白說「目前沒有網路」，也沒有套用按鈕', '沒有網路' in pf.inner_text('[data-v94="fx"]') and not pf.query_selector('[data-v94act="fx-apply"]'), pf.inner_text('[data-v94="fx"]')[:150])
    cf.close()

    # ===== 七、神祇深度頁（每一位都能打開，四種模式都正常，段落有性質標示） =====
    cy, py = newpage(); login(py, 'jun@example.com', 'jun-pass'); loaded(py)
    dz = py.evaluate("""(()=>{ const ids=Object.keys(DEITY_PAGES), bad=[]; const F=DEITY_FACETS.map(f=>f[0]);
      ids.forEach(id=>{ const D=DEITY_PAGES[id]; const miss=F.filter(k=>!D[k]||!String(D[k]).trim()); if(miss.length) bad.push(id+':缺 '+miss.join(','));
        if(!D.core||!(D.points||[]).length||!(D.refs||[]).length) bad.push(id+':核心/重點/參考不足');
        if(D.hs&&!(HOTSPOTS[D.hs]&&HOTSPOTS[D.hs].items.length===HOTSPOTS[D.hs].short.length)) bad.push(id+':熱點圖');
        ['30','3','full','field'].forEach(m=>{ v74Mode=m; let h=''; try{ h=v74DeityPage(id); }catch(e){ bad.push(id+':'+m+' '+e.message); return; } if(h.includes('找不到這位神祇')) bad.push(id+':'+m+' 找不到'); }); });
      v74Mode='full'; return {n:ids.length, bad}; })()""")
    ck('Y1 神祇深度頁：每一位 16 個段落齊全、四種模式都能打開', not dz['bad'], dz['bad'][:6])
    ck('Y2 神祇深度頁數量', dz['n'] >= 60, dz['n'])
    py.evaluate("v74Mode='full'; v74View=null; v74Open('deity:yamuna')"); py.wait_for_timeout(500)
    yt = py.inner_text('body'); nty = py.evaluate("[...document.querySelectorAll('[id^=dpf-] summary .u86-ty')].map(e=>e.textContent)")
    ck('Y3 從學習館打開新的神祇頁（亞穆納女神）：內容、熱點圖都出現，16 個段落都標了歷史／神話／信仰／現代詮釋', '亞穆納' in yt and py.query_selector('[data-hs^="yamuna|"]') is not None and len(nty) >= 16 and {'歷史', '神話', '信仰'} <= set(nty), (len(nty), sorted(set(nty))))
    py.evaluate("v74View=null; v74Open('v96:worldtl')"); py.wait_for_selector('.v96-it')
    n_all = py.evaluate("document.querySelectorAll('.v96-it').length"); py.click('[data-v96civ="eg"]')
    n_noeg = py.evaluate("document.querySelectorAll('.v96-it').length"); eg_left = py.evaluate("[...document.querySelectorAll('.v96-civ')].some(e=>e.textContent==='埃及')")
    ck('Y5 世界宗教時間軸：四個文明加交流都有，按鈕可以篩選', n_all >= 50 and n_noeg < n_all and not eg_left and py.evaluate("['印度','埃及','希臘羅馬','中國','交流'].every(k=>V96_TL.some(e=>V96_CIV[e[0]][0]===k))"), (n_all, n_noeg))
    py.evaluate("v74View=null; v74Open('v96:library')"); py.wait_for_selector('.v96-book')
    lib = py.evaluate("({books:document.querySelectorAll('.v96-book').length, guides:document.querySelectorAll('.v96-book.is-guide [data-v74nav^=\"scr:\"]').length, n:SCRIPTURES.length})")
    py.click('[data-v74nav="scr:gita"]'); py.wait_for_timeout(400)
    ck('Y6 經典圖書館：所有導讀都在裡面、點得開，其他經典有書卡', lib['guides'] == lib['n'] and lib['books'] >= lib['n'] + 20 and '薄伽梵歌' in py.inner_text('body'), lib)
    py.evaluate("v74View=null; v74Open('v96:plants')"); py.wait_for_selector('.v96-pl')
    pl = py.evaluate("({chips:document.querySelectorAll('.v96-pl').length, n:V85_PLANTS.length, dated:document.querySelectorAll('.v96-pdate li').length})")
    py.click('[data-v74go="b5:plant:mustard"]'); py.wait_for_timeout(400)
    ck('Y7 神聖植物專區：每一種植物都有入口、可依行程日期看，新植物能打開', pl['chips'] == pl['n'] and pl['n'] >= 19 and pl['dated'] >= 10 and '芥菜' in py.inner_text('body'), pl)
    py.evaluate("v74View=null; setTab('sub',{sub:'learn'})"); py.wait_for_timeout(500)
    cats = py.evaluate("[...document.querySelectorAll('.v81l-cat')].map(b=>b.dataset.v74go)")
    ck('Y8 學習首頁：世界時間軸、經典圖書館、植物專區、神祇關係圖都有入口', {'v96:worldtl', 'v96:library', 'v96:plants', 'v81:deitymap'} <= set(cats), cats)
    wide = {}
    for w in (320, 390):
        py.set_viewport_size({'width': w, 'height': 800})
        for v in ('v96:worldtl', 'v96:library', 'v96:plants'):
            py.evaluate("v74View=null; v74Open('" + v + "')"); py.wait_for_timeout(250)
            wide[str(w) + v] = py.evaluate("document.documentElement.scrollWidth>innerWidth+1")
    ck('Y9 新頁面在 320／390 寬度不會超出畫面', not any(wide.values()), wide)
    ck('Y4 過程中沒有程式錯誤', not py._errs, py._errs[:3])
    # ===== 八、行程資料檢查 =====
    py.set_viewport_size({'width': 390, 'height': 844})
    d4 = py.evaluate("DATA.itinerary.find(d=>d.id==='d04').slots.map(s=>[s[0],s[1]])")
    gi = next(i for i, x in enumerate(d4) if 'Govind Dev Ji' in x[1]); hi = next(i for i, x in enumerate(d4) if 'Hawa Mahal' in x[1])
    times = [x[0] for x in d4]
    ck('Z1 建議版 2/26：Govind Dev Ji 改到傍晚、風之宮提前，時間順序正確、活動數不變', d4[gi][0] == '17:15–18:00' and d4[hi][0] == '15:00–15:45' and len(d4) == 10 and times == sorted(times, key=lambda t: int(t[:2]) * 60 + int(t[3:5])), d4)
    ids_ok = py.evaluate("(()=>{ const d=DATA.itinerary.find(d=>d.id==='d04'); return d.slots.every((s,i)=>d.slotIds[i]===('a:d04:'+slotHash(slotCore(s[1])))||d.slotIds[i].indexOf('a:d04:'+slotHash(slotCore(s[1])))===0); })()")
    orig = py.evaluate("(()=>{ setItinVersion('original'); const d=DATA.itinerary.find(d=>d.id==='d04'); const g=d.slots.find(s=>s[1].includes('Govind')); const r=g?g[0]:null; setItinVersion('optimized'); return r; })()")
    ck('Z2 活動文字沒改，勾選與筆記的編號對得上；原始版行程沒有被改動', ids_ok and orig != '17:15–18:00', (ids_ok, orig))
    notes = py.evaluate("['d02','d03','d06','d07','d12'].map(id=>DATA.itinerary.find(d=>d.id===id).notes.join(' '))")
    ck('Z3 各天的提醒已加入（週一休館、齋戒月、泰姬週五休館、火車停駛日、濕婆大夜節）', '週一休館' in notes[0] and '齋戒月' in notes[1] and '週五休館' in notes[2] and 'BSBS' in notes[3] and '濕婆大夜節' in notes[4], notes)
    py.evaluate("setTab('itin')"); py.wait_for_selector('.v97-bn'); py.click('.v97-bn'); py.wait_for_selector('.v97-row')
    pg = py.evaluate("({rows:document.querySelectorAll('.v97-row').length, links:document.querySelectorAll('.v97-row a[href^=\"https://\"]').length, fix:document.querySelectorAll('.v97-fix').length, txt:document.body.innerText})")
    ck('Z4 檢查頁：11 項核對都附來源連結，2 項標為已調整，列出節日與火車開賣日', pg['rows'] == 11 and pg['links'] == 11 and pg['fix'] == 2 and '齋戒月' in pg['txt'] and '2026/12/31' in pg['txt'], {k: pg[k] for k in ('rows', 'links', 'fix')})
    n0 = py.evaluate("(()=>{ const P=v97Pending(); return P.hotels.length+P.transport.length+P.tickets.length+P.tours.length+P.flights.length; })()")
    n1 = py.evaluate("(()=>{ const keep=JSON.stringify(STATE.ticketStatus||{}); STATE.ticketStatus=Object.assign({},STATE.ticketStatus,{4:'已預訂'}); const P=v97Pending(); const n=P.hotels.length+P.transport.length+P.tickets.length+P.tours.length+P.flights.length; STATE.ticketStatus=JSON.parse(keep); return n; })()")
    ck('Z5 待填寫的數量依手機上的實際狀態計算（門票改成已預訂就少一項），不自動產生訂位代號', n1 == n0 - 1 and '不會自動產生' in pg['txt'], (n0, n1))
    py.click('[data-v97day="d04"]'); py.wait_for_timeout(400)
    ck('Z6 「看 2/26 的行程」會打開那一天', py.evaluate("activeDay") == 'd04' and 'Govind Dev Ji' in py.inner_text('#v-itin'))
    ck('Z7 火車路線的車站代號更正為 BSBS；過程中沒有程式錯誤', py.evaluate("DATA.transports.some(t=>t.route.includes('BSBS'))") and not py._errs, py._errs[:3])
    cy.close()
    br.close()
finally:
    mock.terminate(); srv.shutdown()
print(f'\n{len(res) - sum(res)} fail / {len(res)}')
sys.exit(0 if all(res) else 1)
