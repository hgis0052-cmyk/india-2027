"""雲端版登入與私人內容載入的端對端測試。
用 Playwright 開真正的 Chromium，Supabase 用本機模擬（攔截 https://mock.supabase.co 的請求），
資料庫規則照 supabase/migrations 的設計：版本號、衝突、管理內容只有管理員能改。
用法：python3 tests/e2e/boot_test.py <dist 目錄> <V9.0-b1 離線版 HTML> <private 目錄>"""
import json, sys, os, base64, time, threading, http.server, socketserver, functools, urllib.parse, tempfile, glob
from playwright.sync_api import sync_playwright

DIST, OFFLINE, PRIV = sys.argv[1], sys.argv[2], sys.argv[3]
MOCK = 'https://mock.supabase.co'
res = []
def ck(name, cond, info=''):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  → ' + str(info)[:300])); sys.stdout.flush()

# ---- 模擬資料庫 ----
U = {'jun': {'id': '11111111-1111-1111-1111-111111111111', 'email': 'jun@example.com', 'pw': 'right-pass'},
     'zi': {'id': '22222222-2222-2222-2222-222222222222', 'email': 'zi@example.com', 'pw': 'zi-pass'},
     'x': {'id': '33333333-3333-3333-3333-333333333333', 'email': 'x@example.com', 'pw': 'x-pass'}}
SP = {'jun': 'aaaaaaaa-0000-0000-0000-00000000000a', 'zi': 'bbbbbbbb-0000-0000-0000-00000000000b', 'shared': 'cccccccc-0000-0000-0000-00000000000c'}
PROFILE = {'jun': {'person': 'jun', 'display_name': '均大', 'is_admin': True}, 'zi': {'person': 'zi', 'display_name': '姿大', 'is_admin': True}}
MEMBER = {'jun': ['jun', 'shared'], 'zi': ['zi', 'shared'], 'x': []}
REC = {}   # (space, collection, key) -> {data, version}
CALLS = {'rpc': 0, 'token': 0}

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
def jwt(u):
    now = int(time.time())
    return b64({'alg': 'HS256', 'typ': 'JWT'}) + '.' + b64({'sub': U[u]['id'], 'email': U[u]['email'], 'role': 'authenticated', 'aud': 'authenticated', 'exp': now + 3600, 'iat': now}) + '.sig'
def who(req):
    a = req.headers.get('authorization', '')
    if not a.startswith('Bearer ') or a.count('.') != 2: return None
    try:
        p = a.split('.')[1]; p += '=' * (-len(p) % 4); sub = json.loads(base64.urlsafe_b64decode(p))['sub']
        return next((k for k, v in U.items() if v['id'] == sub), None)
    except Exception: return None

def handle(route, req):
    u = urllib.parse.urlparse(req.url); q = urllib.parse.parse_qs(u.query); path = u.path
    def send(status, body, ct='application/json'):
        route.fulfill(status=status, body=json.dumps(body) if not isinstance(body, str) else body, headers={'content-type': ct, 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'})
    if req.method == 'OPTIONS': return send(200, '')
    if path == '/auth/v1/token':
        CALLS['token'] += 1
        b = json.loads(req.post_data or '{}'); k = next((k for k, v in U.items() if v['email'] == b.get('email')), None)
        if not k or U[k]['pw'] != b.get('password'): return send(400, {'error': 'invalid_grant', 'error_description': 'Invalid login credentials', 'code': 'invalid_credentials', 'msg': 'Invalid login credentials'})
        now = int(time.time())
        return send(200, {'access_token': jwt(k), 'token_type': 'bearer', 'expires_in': 3600, 'expires_at': now + 3600, 'refresh_token': 'r-' + k,
                          'user': {'id': U[k]['id'], 'aud': 'authenticated', 'role': 'authenticated', 'email': U[k]['email'], 'app_metadata': {'provider': 'email'}, 'user_metadata': {}, 'created_at': '2026-12-27T00:00:00Z'}})
    if path == '/auth/v1/logout': return send(204, '')
    if path == '/auth/v1/user':
        k = who(req)
        return send(200, {'id': U[k]['id'], 'email': U[k]['email'], 'aud': 'authenticated', 'role': 'authenticated'}) if k else send(401, {'msg': 'no'})
    k = who(req)
    if path.startswith('/rest/v1/') and not k: return send(401, {'message': 'permission denied'})
    mine = [SP[s] for s in MEMBER.get(k, [])]
    if path == '/rest/v1/profiles':
        rid = q.get('id', [''])[0].replace('eq.', '')
        rows = [dict(PROFILE[p]) for p in PROFILE if U[p]['id'] == rid and mine]
        if 'vnd.pgrst.object' in req.headers.get('accept', ''):
            return send(200, rows[0]) if rows else send(406, {'code': 'PGRST116', 'details': 'The result contains 0 rows', 'hint': None, 'message': 'JSON object requested, multiple (or no) rows returned'})
        return send(200, rows)
    if path == '/rest/v1/spaces':
        return send(200, [{'id': SP[s], 'slug': s, 'kind': 'shared' if s == 'shared' else 'private', 'name': s} for s in MEMBER.get(k, [])])
    if path == '/rest/v1/records':
        sp = q.get('space_id', [''])[0].replace('eq.', ''); cols = q.get('collection', [''])[0].replace('in.(', '').rstrip(')').split(',')
        if sp not in mine: return send(200, [])
        return send(200, [{'collection': c, 'record_key': key, 'data': v['data'], 'version': v['version']} for (s, c, key), v in REC.items() if s == sp and c in cols])
    if path == '/rest/v1/rpc/save_record':
        CALLS['rpc'] += 1
        b = json.loads(req.post_data or '{}'); sp = b['p_space']; col = b['p_collection']; key = b['p_key']
        if sp not in mine: return send(403, {'code': '42501', 'message': 'not allowed'})
        if col.startswith('content:') and not PROFILE.get(k, {}).get('is_admin'): return send(403, {'code': '42501', 'message': 'admin only'})
        cur = REC.get((sp, col, key))
        if not cur:
            REC[(sp, col, key)] = {'data': b['p_data'], 'version': 1}; return send(200, {'status': 'created', 'version': 1})
        if cur['data'] == b['p_data']: return send(200, {'status': 'same', 'version': cur['version']})
        if cur['version'] != b.get('p_base_version'): return send(200, {'status': 'conflict', 'version': cur['version']})
        cur['data'] = b['p_data']; cur['version'] += 1; return send(200, {'status': 'saved', 'version': cur['version']})
    return send(404, {'message': 'not mocked: ' + path})

# ---- 靜態伺服器 ----
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(H, directory=DIST)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{port}/'

priv_code = {os.path.basename(f)[:-3]: open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(PRIV, 'statements', '*.js'))}
priv_tok = json.load(open(os.path.join(PRIV, 'tokens.json'), encoding='utf-8'))

with sync_playwright() as pw:
    br = pw.chromium.launch()
    def newpage(w=390, h=844):
        ctx = br.new_context(viewport={'width': w, 'height': h}); ctx.route(MOCK + '/**', handle)
        p = ctx.new_page(); p._errs = []; p.on('pageerror', lambda e: p._errs.append(str(e)))
        return ctx, p
    ctx, p = newpage()
    p.goto(BASE); p.wait_for_selector('#jzLogin', timeout=15000)
    ck('L1 打開網址先看到登入畫面', p.is_visible('#jzEmail') and p.is_visible('#jzPw'))
    ck('L2 登入畫面沒有私人內容（程式還沒執行）', p.evaluate("typeof DATA==='undefined' && typeof ASTRO_LAYER==='undefined'"))
    p.fill('#jzEmail', 'jun@example.com'); p.fill('#jzPw', 'wrong'); p.click('#jzLogin button[type=submit]')
    p.wait_for_selector('.jz-err', timeout=10000)
    ck('L3 密碼錯誤：顯示「Email 或密碼不正確」', 'Email 或密碼不正確' in p.inner_text('.jz-err'), p.inner_text('#jzBoot'))
    p.fill('#jzEmail', 'jun@example.com'); p.fill('#jzPw', 'right-pass'); p.click('#jzLogin button[type=submit]')
    p.wait_for_selector('#jzFile', state='attached', timeout=15000)
    ck('L4 管理員第一次登入：看到「匯入私人內容」', '匯入私人內容' in p.inner_text('#jzBoot'))
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.html'); tmp.write(b'<html><body>not it</body></html>'); tmp.close()
    p.set_input_files('#jzFile', tmp.name); p.wait_for_selector('.jz-err', timeout=10000)
    ck('I1 選錯檔案：清楚說明要選哪個檔案', 'JunDa_ZiDa_INDIA_2027_V9.0_b1.html' in p.inner_text('.jz-err'))
    p.set_input_files('#jzFile', OFFLINE)
    p.wait_for_function('window.JZ_CLOUD && window.JZ_CLOUD.loaded === true', timeout=60000); p.wait_for_timeout(2500)
    codes = {k: v['data']['t'] for (s, c, k), v in REC.items() if c == 'content:code'}
    toks = {k: v['data']['t'] for (s, c, k), v in REC.items() if c == 'content:token'}
    ck('I2 私人內容全部存進共同空間（%d 段程式、%d 個字串）' % (len(codes), len(toks)), codes == priv_code and toks == priv_tok and all(s == SP['shared'] for (s, c, k) in REC))
    ck('I3 匯入時沒有任何私人內容寫進個人私人空間', not any(s != SP['shared'] for (s, c, k) in REC))
    ck('A1 登入後 App 正常執行（版本 V9.0-b1）', p.evaluate("typeof APP_VERSION!=='undefined' && APP_VERSION==='V9.0-b1'"), p._errs[:2])
    ck('A2 私人內容已載入（行程、星盤）', p.evaluate("typeof DATA==='object' && typeof ASTRO_LAYER==='object' && !!DATA.tripInfo"))
    ck('A3 試用版提示與登出按鈕', p.is_visible('#jzTrial') and '試用版' in p.inner_text('#jzTrial') and '登出 均大' in p.inner_text('#jzTrial'))
    ck('A4 首頁畫面有內容', len(p.inner_text('#v-home')) > 200 if p.query_selector('#v-home') else False)
    ck('A5 沒有程式錯誤', not p._errs, p._errs[:3])
    rpc_after_import = CALLS['rpc']
    # 組回的程式與舊版逐字相同
    full = open(OFFLINE, encoding='utf-8').read()
    import re as _re
    full = _re.sub(r'<script>var V85_EMB=[\s\S]*?</script>\n', '', full, count=1)
    legacy_js = full[full.index('>', full.index('<script')) + 1: full.rindex('</script>')]
    got = p.evaluate("[...document.body.querySelectorAll('script')].filter(s=>!s.src).map(s=>s.textContent).sort((a,b)=>b.length-a.length)[0]")
    ck('A6 組回的 App 程式和舊版逐字相同', got == legacy_js, (len(got or ''), len(legacy_js)))
    p.screenshot(path='/tmp/jz_app.png')
    # 重新整理：保持登入、不再匯入
    p.reload(); p.wait_for_function('window.JZ_CLOUD && window.JZ_CLOUD.loaded === true', timeout=60000)
    ck('R1 重新整理後保持登入，直接載入 App', p.evaluate("APP_VERSION") == 'V9.0-b1' and CALLS['rpc'] == rpc_after_import)
    # 登出
    p.click('#jzLogout'); p.wait_for_selector('#jzLogin', timeout=15000)
    ck('O1 登出後回到登入畫面，登入資料已清除', p.evaluate("localStorage.getItem('jz-auth')") is None)
    ctx.close()
    # 非管理員且還沒匯入
    saved = dict(REC); REC.clear(); PROFILE['zi']['is_admin'] = False
    ctx, p = newpage(); p.goto(BASE); p.wait_for_selector('#jzLogin')
    p.fill('#jzEmail', 'zi@example.com'); p.fill('#jzPw', 'zi-pass'); p.click('#jzLogin button[type=submit]')
    p.wait_for_function("document.body.innerText.includes('私人內容還沒匯入')", timeout=15000)
    ck('N1 非管理員、還沒匯入：請管理員先匯入，不顯示匯入按鈕', p.query_selector('#jzFile') is None)
    REC.update(saved)
    p.click('[data-act=retry]'); p.wait_for_function('window.JZ_CLOUD && window.JZ_CLOUD.loaded === true', timeout=60000)
    ck('N2 管理員匯入後，姿大按「再試一次」就能進入', p.evaluate("APP_VERSION") == 'V9.0-b1' and '登出 姿大' in p.inner_text('#jzTrial'))
    ck('N3 姿大進入時沒有程式錯誤', not p._errs, p._errs[:3])
    ctx.close(); PROFILE['zi']['is_admin'] = True
    # 不在空間裡的帳號
    ctx, p = newpage(); p.goto(BASE); p.wait_for_selector('#jzLogin')
    p.fill('#jzEmail', 'x@example.com'); p.fill('#jzPw', 'x-pass'); p.click('#jzLogin button[type=submit]')
    p.wait_for_function("document.body.innerText.includes('還沒有加入旅行')", timeout=15000)
    ck('X1 有帳號但不在旅行空間：不載入 App', p.evaluate("typeof DATA==='undefined'"))
    ctx.close()
    # 沒有設定資料庫
    ctx, p = newpage(); ctx.route('**/config.js', lambda r, q: r.fulfill(status=200, body='window.JZ_CONFIG={};', headers={'content-type': 'text/javascript'}))
    p.goto(BASE); p.wait_for_function("document.body.innerText.includes('還沒有設定資料庫')", timeout=15000)
    ck('C1 沒有設定資料庫時清楚說明', True)
    ctx.close()
    # 寬度與字級
    over = {}
    for w in (320, 375, 390, 430, 768, 1440):
        ctx, p = newpage(w, 900); p.goto(BASE); p.wait_for_selector('#jzLogin')
        over[w] = p.evaluate("document.documentElement.scrollWidth>innerWidth+1 || [...document.querySelectorAll('#jzBoot *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)")
        if w == 390:
            small = p.evaluate("[...document.querySelectorAll('#jzBoot input:not([type=checkbox])')].filter(i=>parseFloat(getComputedStyle(i).fontSize)<16).length")
            p.screenshot(path='/tmp/jz_login.png')
        ctx.close()
    ck('W1 登入畫面 320–1440 六種寬度沒有超出', not any(over.values()), over)
    ck('W2 輸入框字級 ≥16px（iPhone 不會自動放大）', small == 0)
    br.close()
print(f'\n{len(res) - sum(res)} fail / {len(res)}')
sys.exit(0 if all(res) else 1)
