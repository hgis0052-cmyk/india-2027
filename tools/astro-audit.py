"""星盤與每日流日數據精確驗證（第二部分，接在 tools/astro-verify.py 之後）。
重算並核對：Placidus 宮位（獨立公式）、逆行（第二套星曆）、平均交點、印度占星（108 Pada、整宮制、羅喉計都、D9、
Drishti、Vimshottari 大運與分運）、每日入相出相、容許度開始與結束時間、精確時刻、短中長期分類、Panchanga
（Karana、Vara、Tithi／月宿／Yoga 結束時間）、出生時間與地點的敏感度，以及 66 篇每日文章裡寫到的星象數字。
用法：python3 -I tools/astro-audit.py <匯出資料夾> <astro-verify 結果 JSON> <公開摘要 JSON> <私人明細 JSON>
匯出資料夾要有 App 執行時的 ASTRO、ASTRO_LAYER、FLOW_DAYS、V62_ESSAYS、V73_DEEP、V73_SHARED_ADD、SOUL_BLUEPRINT（JSON）。
公開摘要只放分類、筆數與方法說明，不放任何星盤數值或出生資料；私人明細請放在專案外或 private/。"""
import json, math, os, re, sys, platform
from datetime import datetime, timedelta
import swisseph as swe
import astropy, erfa
from astropy.time import Time
from astropy.coordinates import get_body, GeocentricTrueEcliptic, solar_system_ephemeris
solar_system_ephemeris.set('builtin')

EX, BASE, OUT_PUB, OUT_PRIV = sys.argv[1:5]
J = lambda n: json.load(open(f'{EX}/{n}.json'))
A, L, F, E62, E73, SADD = J('ASTRO'), J('ASTRO_LAYER'), J('FLOW_DAYS'), J('V62_ESSAYS'), J('V73_DEEP'), J('V73_SHARED_ADD')
SIGNS = ['牡羊', '金牛', '雙子', '巨蟹', '獅子', '處女', '天秤', '天蠍', '射手', '摩羯', '水瓶', '雙魚']
P = {'太陽': swe.SUN, '月亮': swe.MOON, '水星': swe.MERCURY, '金星': swe.VENUS, '火星': swe.MARS, '木星': swe.JUPITER,
     '土星': swe.SATURN, '天王星': swe.URANUS, '海王星': swe.NEPTUNE, '冥王星': swe.PLUTO, '北交點': swe.TRUE_NODE}
EN = {'Sun': '太陽', 'Moon': '月亮', 'Mercury': '水星', 'Venus': '金星', 'Mars': '火星', 'Jupiter': '木星', 'Saturn': '土星',
      'Uranus': '天王星', 'Neptune': '海王星', 'Pluto': '冥王星', 'North Node': '北交點', 'True Node': '北交點', 'Node': '北交點',
      'Ascendant': '上升', 'ASC': '上升', 'MC': '天頂', 'Midheaven': '天頂'}
FL = swe.FLG_MOSEPH | swe.FLG_SPEED
ASP = {'合': 0, '六分': 60, '四分': 90, '三分': 120, '對分': 180}
ASPN = {'合相': '合', '合': '合', '六分相': '六分', '六分': '六分', '六合': '六分', '四分相': '四分', '四分': '四分', '刑': '四分',
        '三分相': '三分', '三分': '三分', '三合': '三分', '拱': '三分', '對分相': '對分', '對分': '對分', '對沖': '對分', '沖': '對分'}
NAK = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni',
       'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
       'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
DLORD = ['計都', '金星', '太陽', '月亮', '火星', '羅喉', '木星', '土星', '水星']
DYEAR = {'計都': 7, '金星': 20, '太陽': 6, '月亮': 10, '火星': 7, '羅喉': 18, '木星': 16, '土星': 19, '水星': 17}
NS = 40 / 3
TRANSIT_ORB = 2.5

R = {}          # 分類 → [通過, 不符]
DETAIL = []     # 私人明細：每一項不符或需注意的說明
CAT = ''
def ck(name, ok, info=''):
    R.setdefault(CAT, [0, 0])[0 if ok else 1] += 1
    if not ok: DETAIL.append({'cat': CAT, 'item': name, 'info': str(info)[:300]})
NOTE = []       # 不算錯、但要讓人知道的事（例如文章用了舊容許度）
def note(cat, kind, item, info=''): NOTE.append({'cat': cat, 'kind': kind, 'item': item, 'info': str(info)[:300]})

def adiff(a, b): return abs((a - b + 180) % 360 - 180)
def sign_i(lon): return int(lon // 30) % 12
def ist_jd(s):  # 'YYYY-MM-DD HH:MM'（印度時間）
    d = datetime.strptime(s[:16], '%Y-%m-%d %H:%M') - timedelta(hours=5, minutes=30)
    return swe.julday(d.year, d.month, d.day, d.hour + d.minute / 60)
def lon_at(jd, name):
    x, _ = swe.calc_ut(jd, P[name], FL); return x[0], x[3]
def jd_to_ist(jd):
    y, m, d, h = swe.revjul(jd + 5.5 / 24); t = datetime(y, m, d) + timedelta(hours=h); return t
def ut_dt(jd):
    y, m, d, h = swe.revjul(jd); return datetime(y, m, d) + timedelta(hours=h)

NAT = {w: L['natal'][w] for w in ('jun', 'zi')}
def natal_lon(w, k):
    N = NAT[w]; x = N['points'].get(k) or N['angles'].get(k); return None if x is None else x['lon']
def orb_at(jd, t, n, a, w):
    nl = natal_lon(w, n)
    if nl is None or t not in P: return None
    return abs(adiff(lon_at(jd, t)[0], nl) - ASP[a])
# 出生地座標從私人資料（ASTRO_LAYER.method.western）讀取，不寫在公開程式裡
_m = re.search(r'北緯\s*([\d.]+)°\s*東經\s*([\d.]+)°', L['method']['western'])
LAT, LON = float(_m.group(1)), float(_m.group(2))

# ---------- 一、出生資料與敏感度 ----------
CAT = '出生資料與敏感度'
BIRTH = {}
for w in ('jun', 'zi'):
    N = NAT[w]
    m = re.match(r'(\d{4})/(\d{1,2})/(\d{1,2}) (\d{1,2}):(\d{2})（GMT\+(\d+)）', N['birth'])
    y, mo, d, h, mi, tz = map(int, m.groups()); BIRTH[w] = (y, mo, d, h, mi, tz)
    ck(f'{w} 時區與出生年份的夏令時間（出生地當年未實施夏令時間）', tz == 8, tz)
    jd0 = N['jd_ut']
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    def snap(jd, lat=LAT, lon=LON):
        cus, am = swe.houses(jd, lat, lon, b'P'); ay = swe.get_ayanamsa_ut(jd)
        mo_ = lon_at(jd, '月亮')[0]; ms = (mo_ - ay) % 360; lag = (am[0] - ay) % 360
        hs = {}
        for k in P:
            L_ = lon_at(jd, k)[0]
            hs[k] = next(i + 1 for i in range(12) if (L_ - cus[i]) % 360 < (cus[(i + 1) % 12] - cus[i]) % 360)
        return {'asc_sign': sign_i(am[0]), 'mc_sign': sign_i(am[1]), 'houses': hs, 'moon_pada': int(ms // (NS / 4)),
                'lagna_sign': sign_i(lag), 'd9_lagna': int(lag // (10 / 3)) % 12, 'moon_nak': int(ms // NS), 'asc': am[0]}
    base = snap(jd0); sens = {}
    for lab, dt in (('±1 分鐘', 1), ('±5 分鐘', 5), ('±15 分鐘', 15)):
        chg = set()
        for sgn in (-1, 1):
            s2 = snap(jd0 + sgn * dt / 1440)
            for k in ('asc_sign', 'mc_sign', 'lagna_sign', 'd9_lagna', 'moon_nak', 'moon_pada'):
                if s2[k] != base[k]: chg.add(k)
            if s2['houses'] != base['houses']: chg.add('houses')
        sens[lab] = sorted(chg)
    place = set()
    for dlat, dlon in ((0.1, 0), (-0.1, 0), (0, 0.1), (0, -0.1)):
        s2 = snap(jd0, LAT + dlat, LON + dlon)
        for k in ('asc_sign', 'mc_sign', 'lagna_sign', 'd9_lagna'):
            if s2[k] != base[k]: place.add(k)
        if s2['houses'] != base['houses']: place.add('houses')
    asc_shift = max(adiff(snap(jd0, LAT + a, LON + b)['asc'], base['asc']) for a, b in ((0.1, 0), (-0.1, 0), (0, 0.1), (0, -0.1)))
    note(CAT, '敏感度', f'{w} 出生時間誤差', json.dumps(sens, ensure_ascii=False))
    note(CAT, '敏感度', f'{w} 出生地點 ±0.1°（約 11 公里）', f'上升最多移動 {asc_shift:.2f}°；會改變：{sorted(place) or "無"}')
    note(CAT, '待確認', f'{w} 出生地', '只有城市名稱，使用該城市的概略座標；出生醫院或區域未確認')

# ---------- 二、西洋：Placidus 宮位（獨立公式）、逆行（第二套星曆）、交點 ----------
CAT = '西洋本命（獨立公式與第二套星曆）'
def placidus(jd, lat, lon):
    t = Time(jd, format='jd', scale='utc')
    gast = t.sidereal_time('apparent', 'greenwich').deg; ramc = (gast + lon) % 360
    eps = math.degrees(erfa.obl06(t.tt.jd1, t.tt.jd2) + erfa.nut06a(t.tt.jd1, t.tt.jd2)[1])
    e, f = math.radians(eps), math.radians(lat)
    def lam_from_ra(ra):
        r = math.radians(ra); return math.degrees(math.atan2(math.sin(r), math.cos(r) * math.cos(e))) % 360
    def solve(fn):
        lam = lam_from_ra(ramc + 30)
        for _ in range(60):
            dec = math.asin(math.sin(e) * math.sin(math.radians(lam)))
            ad = math.degrees(math.asin(max(-1, min(1, math.tan(f) * math.tan(dec)))))
            lam2 = lam_from_ra(fn(90 + ad, 90 - ad))
            if adiff(lam2, lam) < 1e-9: break
            lam = lam2
        return lam
    c = {}
    c[11] = solve(lambda dsa, nsa: ramc + dsa / 3); c[12] = solve(lambda dsa, nsa: ramc + 2 * dsa / 3)
    c[2] = solve(lambda dsa, nsa: ramc + 180 - 2 * nsa / 3); c[3] = solve(lambda dsa, nsa: ramc + 180 - nsa / 3)
    for k in (11, 12, 2, 3): c[(k + 6 - 1) % 12 + 1] = (c[k] + 180) % 360
    return c
SKY = {'太陽': 'sun', '月亮': 'moon', '水星': 'mercury', '金星': 'venus', '火星': 'mars', '木星': 'jupiter', '土星': 'saturn', '天王星': 'uranus', '海王星': 'neptune'}
def sky_lon(jd, name):
    t = Time(jd, format='jd', scale='utc'); c = get_body(SKY[name], t).transform_to(GeocentricTrueEcliptic(equinox=t, obstime=t)); return c.lon.deg % 360
for w in ('jun', 'zi'):
    N = NAT[w]; jd = N['jd_ut']; c = placidus(jd, LAT, LON)
    for k in (2, 3, 5, 6, 8, 9, 11, 12):
        ck(f'{w} 第{k}宮起點（Placidus 獨立迭代公式）', adiff(c[k], N['houses'][k - 1]['cusp']) < 0.02, (round(c[k], 3), N['houses'][k - 1]['cusp']))
    for k in SKY:
        if k == '月亮': continue
        sp = adiff(sky_lon(jd + 0.5, k), sky_lon(jd - 0.5, k)) * (1 if ((sky_lon(jd + 0.5, k) - sky_lon(jd - 0.5, k) + 180) % 360 - 180) > 0 else -1)
        ck(f'{w} {k} 順逆行（第二套星曆前後一天比較）', (sp < 0) == bool(N['points'][k]['retro']), (round(sp, 4), N['points'][k]['retro']))
    mn, _ = swe.calc_ut(jd, swe.MEAN_NODE, FL)
    T = (jd + (swe.deltat(jd)) - 2451545.0) / 36525
    meeus = (125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000) % 360
    ck(f'{w} 平均北交點（Meeus 公式 vs Swiss Ephemeris）', adiff(meeus, mn[0]) < 0.01, (round(meeus, 4), round(mn[0], 4)))
    note(CAT, '方法', f'{w} 真北交點與平均北交點相差', f'{adiff(N["points"]["北交點"]["lon"], mn[0]):.2f}°（App 用真北交點）')
    sn = N['points'].get('南交點')
    if sn: ck(f'{w} 南交點＝北交點對面', adiff(sn['lon'], (N['points']['北交點']['lon'] + 180) % 360) < 0.001)

# ---------- 三、印度占星 ----------
CAT = '印度占星（Lahiri、D1、D9、月宿、Pada、整宮制、羅喉計都、Drishti、大運）'
DR = {'火星': (4, 7, 8), '木星': (5, 7, 9), '土星': (3, 7, 10)}
for w in ('jun', 'zi'):
    N = NAT[w]; V = N['vedic']; jd = N['jd_ut']; ay = V['ayanamsa']; lg = sign_i(V['lagna']['lon'])
    rahu = swe.calc_ut(jd, swe.TRUE_NODE, FL | swe.FLG_SIDEREAL)[0][0]
    for k, x in V['planets'].items():
        lon = x['lon']; ni = int(lon // NS)
        ck(f'{w} {k} 月宿', NAK[ni] == x['nak'], (NAK[ni], x['nak']))
        ck(f'{w} {k} Pada（108 份之一）', int((lon % NS) // (NS / 4)) + 1 == x['pada'], x['pada'])
        ck(f'{w} {k} 月宿守護星', DLORD[ni % 9] == x['nak_lord'], (DLORD[ni % 9], x['nak_lord']))
        ck(f'{w} {k} 整宮制宮位', (sign_i(lon) - lg) % 12 + 1 == x['whole_house'], x['whole_house'])
        ck(f'{w} {k} 星座', SIGNS[sign_i(lon)] == x['sign'])
    if '羅喉' in V['planets']: ck(f'{w} 羅喉＝恆星黃道真北交點', adiff(V['planets']['羅喉']['lon'], rahu) < 0.001, (round(rahu, 3), V['planets']['羅喉']['lon']))
    if '計都' in V['planets'] and '羅喉' in V['planets']: ck(f'{w} 計都＝羅喉對面', adiff(V['planets']['計都']['lon'], (V['planets']['羅喉']['lon'] + 180) % 360) < 0.001)
    # D9：用傳統規則（動態星座從本座起、固定星座從第 9 座起、變動星座從第 5 座起）獨立推算
    def d9(lon):
        s = sign_i(lon); part = int((lon % 30) // (10 / 3)); start = s if s % 3 == 0 else (s + 8 if s % 3 == 1 else s + 4)
        return SIGNS[(start + part) % 12]
    ck(f'{w} D9 上升', d9(V['lagna']['lon']) == V['navamsa']['lagna'], (d9(V['lagna']['lon']), V['navamsa']['lagna']))
    for k, sgn in V['navamsa']['planets'].items():
        if k in V['planets']: ck(f'{w} D9 {k}', d9(V['planets'][k]['lon']) == sgn, (d9(V['planets'][k]['lon']), sgn))
    # Drishti（整宮制）
    inh = {}
    for k, x in V['planets'].items(): inh.setdefault(x['whole_house'], []).append(k)
    for dd in V.get('drishti', []):
        ok = dd['to_house'] == (dd['from_house'] + dd['nth'] - 2) % 12 + 1 and dd['nth'] in DR.get(dd['from'], (7,)) + (() if dd['from'] not in ('羅喉', '計都') else (5, 9))
        ok = ok and sorted(dd['planets']) == sorted(p for p in inh.get(dd['to_house'], []) if p != dd['from'])
        ck(f'{w} Drishti {dd["from"]} 第 {dd["nth"]} 宮', ok, dd)
    # Vimshottari 大運與分運
    D = V['dasha']; ms = V['planets']['月亮']['lon']; ni = int(ms // NS); frac = (ms % NS) / NS; lord = DLORD[ni % 9]
    ck(f'{w} 大運起始月宿與主星', NAK[ni] == D['birth_nak'] and lord == D['birth_lord'], (NAK[ni], lord))
    ck(f'{w} 出生時已過比例', abs(frac - D['elapsed_fraction']) < 0.0005, (round(frac, 4), D['elapsed_fraction']))
    ck(f'{w} 第一個大運剩餘年數', abs(DYEAR[lord] * (1 - frac) - D['balance_years']) < 0.002, (round(DYEAR[lord] * (1 - frac), 3), D['balance_years']))
    born = ut_dt(jd); yr = 365.25
    seq = DLORD[ni % 9:] + DLORD[:ni % 9]
    t0 = born - timedelta(days=DYEAR[lord] * frac * yr); mahas = []
    for i in range(18):
        lo = seq[i % 9]; t1 = t0 + timedelta(days=DYEAR[lo] * yr); mahas.append((lo, t0, t1)); t0 = t1
    trip = datetime(2027, 3, 1)
    mh = next(m for m in mahas if m[1] <= trip < m[2])
    tr = D.get('trip', {})
    ck(f'{w} 旅程期間的大運', mh[0] == tr.get('maha'), (mh[0], tr.get('maha')))
    rng = [mh[1].strftime('%Y-%m-%d'), mh[2].strftime('%Y-%m-%d')]
    ck(f'{w} 大運起訖日', all(abs((datetime.strptime(a, '%Y-%m-%d') - datetime.strptime(b, '%Y-%m-%d')).days) <= 1 for a, b in zip(rng, tr.get('maha_range', ['', ''])) if b), (rng, tr.get('maha_range')))
    i0 = DLORD.index(mh[0]); a0 = mh[1]; span = DYEAR[mh[0]] * yr
    for j in range(9):
        lo = DLORD[(i0 + j) % 9]; a1 = a0 + timedelta(days=span * DYEAR[lo] / 120)
        if a0 <= trip < a1:
            ck(f'{w} 旅程期間的分運', lo == tr.get('antar'), (lo, tr.get('antar')))
            ar = [a0.strftime('%Y-%m-%d'), a1.strftime('%Y-%m-%d')]
            ck(f'{w} 分運起訖日', all(abs((datetime.strptime(a, '%Y-%m-%d') - datetime.strptime(b, '%Y-%m-%d')).days) <= 1 for a, b in zip(ar, tr.get('antar_range', ['', ''])) if b), (ar, tr.get('antar_range')))
        a0 = a1

# ---------- 四、22 天：入相出相、容許度開始與結束、精確時刻、短中長期 ----------
CAT = '22 天行運相位（入相出相、容許度起訖、精確時刻、期間分類）'
def speed(t, jd): return lon_at(jd, t)[1]
def tol(t, jd): return abs(speed(t, jd)) * 1.5 / 1440 + 0.006
for D in L['days']:
    jd8 = ist_jd(D['date'] + ' 08:00')
    for w in ('jun', 'zi'):
        for a in D['persons'][w]['aspects']:
            t, n, asp = a['t'], a['n'], a['a']; nm = f"{D['date']} {w} 行運{t}{asp}本命{n}"
            o0 = orb_at(jd8, t, n, asp, w)
            if o0 is None: continue
            ck(nm + ' 08:00 角距', abs(o0 - a['o']) < 0.011, (round(o0, 3), a['o']))
            o1, om = orb_at(jd8 + 1 / 24, t, n, asp, w), orb_at(jd8 - 1 / 24, t, n, asp, w)
            if abs(speed(t, jd8)) < 0.005: note(CAT, '停滯', nm + ' 入相／出相', '行運點幾乎停滯（每日移動 < 0.005°），入相出相不明確；畫面已改標「停滯（不明確）」')
            elif o0 > 0.02: ck(nm + ' 入相／出相', (o1 < om) == bool(a['applying']), (round(om, 5), round(o1, 5), a['applying']))
            for k in ('start', 'end'):
                if a.get(k):
                    j = ist_jd(a[k]); ok_ = orb_at(j, t, n, asp, w)
                    ck(nm + (' 進入' if k == 'start' else ' 離開') + ' 2.5° 的時間', abs(ok_ - TRANSIT_ORB) < tol(t, j) * 3, (a[k], round(ok_, 3)))
            for x in a.get('exact') or []:
                j = ist_jd(x['time']); ox = orb_at(j, t, n, asp, w)
                # 「精確」清單裡也有逆行／交點擺動時的最接近點（資料會寫出當時的角距），所以比對角距本身
                ck(nm + ' 精確時刻 ' + x['time'], abs(ox - float(x.get('orb', 0))) < tol(t, j) * 2 + 0.002, (round(ox, 4), x.get('orb')))
                if float(x.get('orb', 0)) > 0.01: note(CAT, '最接近但未精確', nm + ' ' + x['time'], f"角距 {x['orb']}°；畫面已改成標示「最接近、未精確」")
            term = a.get('term') or ''
            mm = re.search(r'約\s*([\d.]+)\s*(小時|天|個月)', term)
            if mm and a.get('start') and a.get('end'):
                dur_h = (ist_jd(a['end']) - ist_jd(a['start'])) * 24
                v = float(mm.group(1)) * {'小時': 1, '天': 24, '個月': 24 * 30.44}[mm.group(2)]
                ck(nm + ' 期間長短「' + term + '」', 0.6 <= dur_h / v <= 1.5, (round(dur_h, 1), v))

# ---------- 五、Panchanga（Karana、Vara、結束時間） ----------
CAT = '每日 Panchanga（Vara、Karana、Tithi／月宿／Yoga 結束時間）'
KAR = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti']
VARA = ['Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara', 'Ravivara']
def elong(jd): return (lon_at(jd, '月亮')[0] - lon_at(jd, '太陽')[0]) % 360
def moon_nak(jd): return int(((lon_at(jd, '月亮')[0] - swe.get_ayanamsa_ut(jd)) % 360) // NS)
def yoga_i(jd): ay = swe.get_ayanamsa_ut(jd); return int(((lon_at(jd, '太陽')[0] - ay + lon_at(jd, '月亮')[0] - ay) % 360) // NS)
for D in L['days']:
    pa = D['panchanga']; y, mo, dd = map(int, D['date'].split('-'))
    wd = datetime(y, mo, dd).weekday()
    ck(f"{D['date']} Vara（星期）", VARA[wd] in pa.get('vara', ''), (VARA[wd], pa.get('vara')))
    sr = swe.rise_trans(swe.julday(y, mo, dd, 0) - 5.5 / 24, swe.SUN, swe.CALC_RISE, (pa['lon'], pa['lat'], 0), 1013.25, 15.0, swe.FLG_MOSEPH)[1][0]
    k = int(elong(sr) // 6)
    kn = 'Kimstughna' if k == 0 else (['Shakuni', 'Chatushpada', 'Naga'][k - 57] if k >= 57 else KAR[(k - 1) % 7])
    kr = pa.get('karana')
    if kr: ck(f"{D['date']} 日出時的 Karana", kn in json.dumps(kr, ensure_ascii=False), (kn, kr))
    for key, fn, step in (('tithi', lambda j: int(elong(j) // 12), 1), ('nakshatra', moon_nak, 1), ('yoga', yoga_i, 1)):
        x = pa.get(key) or {}
        if x.get('ends') and re.match(r'\d{4}-\d\d-\d\d \d\d:\d\d', x['ends']):
            j = ist_jd(x['ends'])
            ck(f"{D['date']} {key} 結束時間 {x['ends'][5:]}", fn(j - 2 / 1440) != fn(j + 2 / 1440), x['ends'])

# ---------- 六、66 篇每日文章 ----------
CAT = '66 篇每日文章引用的星象數據'
PL = '(太陽|月亮|水星|金星|火星|木星|土星|天王星|海王星|冥王星|北交點|上升|天頂)'
SG = '(牡羊|金牛|雙子|巨蟹|獅子|處女|天秤|天蠍|射手|摩羯|水瓶|雙魚)'
AW = '(合相|六分相|四分相|三分相|對分相|對沖|六合|三合|合|六分|四分|三分|對分|刑|拱|沖)'
RA = re.compile(r'(?:(\d{1,2})/(\d{1,2})\s*)?(?:(\d\d:\d\d)\s*)?行運' + PL + r'(逆行)?(?:\s*' + SG + r'座?\s*([\d.]+)°)?(?:（第\s*(\d+)\s*宮）)?\s*' + AW + r'\s*(?:你的|妳的)?本命' + PL)
RB = re.compile(r'行運' + PL + r'(?:與|和)(?:你的|妳的)?本命' + PL + r'(?:形成|呈現|構成)?' + AW)
RORB = re.compile(r'(?:角距|偏差|相差)(?:約|為|只有|只剩|僅)?\s*([\d.]+)\s*(?:°|度)')
RNUM = re.compile(r'個人年\s*(\d+)、個人月\s*(\d+)、個人日\s*(\d+)')
RNAK = re.compile(r'月宿\s*([A-Z][a-z]+(?: [A-Z][a-z]+)?)(?:\s*第\s*(\d)\s*Pada)?')
RILL = re.compile(r'月亮照明\s*(\d+)%')
RNAT = re.compile(r'本命' + PL + r'(?:位於|在|落在|落於)' + SG)
def red(n):
    while n > 9: n = sum(int(c) for c in str(n))
    return n
def pnum(w, date):
    y, mo, d = map(int, date.split('-')); by, bm, bd = BIRTH[w][:3]
    py = red(sum(int(c) for c in f'{bm}{bd}{y}')); pm = red(py + mo); return py, pm, red(pm + sum(int(c) for c in str(d)))
def day_min_orb(date, t, n, asp, w):
    j0 = ist_jd(date + ' 00:00'); return min(orb_at(j0 + i / 144, t, n, asp, w) for i in range(145))
def texts(x):
    if isinstance(x, str): yield x
    elif isinstance(x, dict):
        for v in x.values(): yield from texts(v)
    elif isinstance(x, list):
        for v in x: yield from texts(v)
STAT = {'aspect_ok': 0, 'aspect_outside_rule': 0, 'aspect_wrong': 0, 'orb_ok': 0, 'orb_off': 0, 'pos_ok': 0, 'pos_off': 0,
        'house_ok': 0, 'house_off': 0, 'nak_ok': 0, 'nak_off': 0, 'num_ok': 0, 'num_off': 0, 'natal_ok': 0, 'natal_off': 0, 'ill_ok': 0, 'ill_off': 0}
def check_text(date, ws, txt, where):
    for seg in re.split(r'(?<=[。；\n])', txt):
        owner = ws
        if seg.startswith('均大'): owner = ['jun']
        elif seg.startswith('姿大'): owner = ['zi']
        for m in list(RA.finditer(seg)) + list(RB.finditer(seg)):
            if m.re is RA:
                mon, mday, hm, t, retro, sg, deg, house, aw, n = m.groups()
            else:
                t, n, aw = m.groups(); mon = mday = hm = retro = sg = deg = house = None
            asp = ASPN[aw]; d_ = date if not mon else f'2027-{int(mon):02d}-{int(mday):02d}'
            res_ = []
            for w in owner:
                if natal_lon(w, n) is None or t not in P: continue
                mo_ = day_min_orb(d_, t, n, asp, w)
                res_.append((w, mo_))
            if not res_: continue
            w, mo_ = min(res_, key=lambda r: r[1])
            label = f'{date} {where} 行運{t}{asp}本命{n}'
            if mo_ <= TRANSIT_ORB + 0.01: STAT['aspect_ok'] += 1; ck(label + ' 當天確實在 2.5° 內', True)
            elif mo_ <= 6: STAT['aspect_outside_rule'] += 1; note(CAT, '超出正式容許度', label, f'當天最接近 {mo_:.2f}°，超過 2.5°')
            else: STAT['aspect_wrong'] += 1; ck(label + ' 當天確實形成', False, f'當天最接近 {mo_:.2f}°')
            j8 = ist_jd(d_ + ' 08:00')
            if deg and sg:
                L8, _ = lon_at(j8, t); ok = SIGNS[sign_i(L8)] == sg and abs(L8 % 30 - float(deg)) < 0.02
                STAT['pos_ok' if ok else 'pos_off'] += 1; ck(label + f' 行運位置 {sg} {deg}°（08:00）', ok, round(L8 % 30, 3))
            if house:
                hs = next((DD['persons'][w]['houses'].get(t) for DD in L['days'] if DD['date'] == d_), None)
                if hs is not None:
                    STAT['house_ok' if hs == int(house) else 'house_off'] += 1; ck(label + f' 行運落第 {house} 宮', hs == int(house), hs)
            if hm:
                j = ist_jd(d_ + ' ' + hm); ox = orb_at(j, t, n, asp, w)
                ok = ox < tol(t, j) * 2 or abs(ox - TRANSIT_ORB) < tol(t, j) * 3
                ck(label + f' 時間 {hm}', ok, round(ox, 3))
            tail = seg[m.end():m.end() + 40]; mo2 = RORB.search(tail)
            if mo2 and '精確' not in tail[:mo2.start()]:
                cl = float(mo2.group(1)); o8 = orb_at(j8, t, n, asp, w)
                if cl > 20: o8 = adiff(lon_at(j8, t)[0], natal_lon(w, n))
                ok = abs(o8 - cl) <= (0.011 if '.' in mo2.group(1) and len(mo2.group(1).split('.')[1]) >= 2 else 0.06)
                STAT['orb_ok' if ok else 'orb_off'] += 1; ck(label + f' 角距 {cl}°（08:00）', ok, round(o8, 3))
                if TRANSIT_ORB < cl <= 20: note(CAT, '超出正式容許度', label + f' 文中寫 {cl}°', '舊版文章月亮用 3°；正式規則是 2.5°')
        for m in RNUM.finditer(seg):
            for w in owner:
                ok = tuple(map(int, m.groups())) == pnum(w, date)
                if len(owner) == 1 or ok: STAT['num_ok' if ok else 'num_off'] += 1; ck(f'{date} {where} 個人年月日', ok, pnum(w, date)); break
        for m in RNAK.finditer(seg):
            nk, pd = m.groups()
            if nk not in NAK: continue
            j0 = ist_jd(date + ' 00:00'); seen = {(moon_nak(j0 + i / 144), int((((lon_at(j0 + i / 144, '月亮')[0] - swe.get_ayanamsa_ut(j0 + i / 144)) % 360) % NS) // (NS / 4)) + 1) for i in range(145)}
            ok = any(NAK[a] == nk and (not pd or b == int(pd)) for a, b in seen)
            STAT['nak_ok' if ok else 'nak_off'] += 1; ck(f'{date} {where} 月宿 {nk}' + (f' 第 {pd} Pada' if pd else ''), ok)
        for m in RILL.finditer(seg):
            j8 = ist_jd(date + ' 08:00'); il = (1 - math.cos(math.radians(elong(j8)))) / 2 * 100
            ok = abs(il - int(m.group(1))) <= 1.01; STAT['ill_ok' if ok else 'ill_off'] += 1; ck(f'{date} {where} 月亮照明 {m.group(1)}%', ok, round(il, 1))
        for m in RNAT.finditer(seg):
            k, sg = m.groups()
            oks = [SIGNS[sign_i(natal_lon(w, k))] == sg for w in owner if natal_lon(w, k) is not None]
            if oks:
                ok = any(oks); STAT['natal_ok' if ok else 'natal_off'] += 1; ck(f'{date} {where} 本命{k}在{sg}', ok)

WHO = {'jun': '均大', 'zi': '姿大'}
MATRIX = {}
ELEM = [('本命星盤數據', r'本命' + PL + r'.{0,12}(' + SG[1:-1] + r'|第\s*\d+\s*宮|°)'), ('當日行運數據', r'行運' + PL),
        ('相位與容許度', r'(角距|偏差|容許)'), ('行運落宮', r'第\s*\d{1,2}\s*宮'), ('印度占星', r'(月宿|Nakshatra|Pada|Lahiri|吠陀|Panchanga|Tithi|大運|Dasha)'),
        ('占星傳統解釋', r'(傳統|象徵|古典|心理占星|演化占星)'), ('個人化覺察與內在煉金術', r'(覺察|煉金|內在|陰影)'),
        ('宗教哲學與旅行景點', r'(神廟|佛陀|濕婆|恆河|寺|清真寺|宗教|哲學|經典|神話)'), ('晨間、白天、晚間實踐', None), ('共同靈魂對話', r'(一起|兩人|對方|共同|交換)')]
for i, FD in enumerate(F):
    date = FD['date']; LD = next(x for x in L['days'] if x['date'] == date)
    for w in ('jun', 'zi', 'shared'):
        parts = []
        if w == 'shared':
            parts += [FD.get('shared_reflection', '')] + list(texts((E62.get(date) or {}).get('shared'))) + list(texts((E73.get(date) or {}).get('shared'))) + list(texts(SADD.get(date)))
            owners = ['jun', 'zi']
        else:
            prof = FD['profiles'][WHO[w]]
            parts += list(texts(prof)) + list(texts((E62.get(date) or {}).get(w))) + list(texts((E73.get(date) or {}).get(w)))
            owners = [w]
            # 結構化資料：FLOW_DAYS 的 selected_aspects（舊版容許度：月亮 3°、其他 2°）
            for a in prof.get('selected_aspects', []):
                t, n = EN.get(a['transit'], a['transit']), EN.get(a['natal'], a['natal']); asp = ASPN.get(a['aspect'], a['aspect'])
                if t not in P or natal_lon(w, n) is None or asp not in ASP: continue
                o8 = orb_at(ist_jd(date + ' 08:00'), t, n, asp, w)
                ck(f'{date} {w} 文章選定相位 行運{t}{asp}本命{n} 實際角距', abs(o8 - a['orb']) < 0.011, (round(o8, 3), a['orb']))
                if a['orb'] > TRANSIT_ORB: note(CAT, '超出正式容許度', f'{date} {w} 文章選定相位 行運{t}{asp}本命{n}', f'{a["orb"]:.2f}°（舊版上限 {a.get("orb_limit")}°）')
            pdn = prof.get('personal_day')
            if isinstance(pdn, int): ck(f'{date} {w} 個人日', pdn == pnum(w, date)[2], (pdn, pnum(w, date)))
        txt = '\n'.join(p for p in parts if p)
        check_text(date, owners, txt, {'jun': '均大', 'zi': '姿大', 'shared': '共同'}[w])
        row = {}
        for nm, rx in ELEM:
            if rx is None: row[nm] = bool(re.search(r'(晨|早上|清晨)', txt)) and bool(re.search(r'(白天|中午|午後|日間|下午)', txt)) and bool(re.search(r'(晚|夜|睡前)', txt))
            else: row[nm] = bool(re.search(rx, txt))
        MATRIX[f'{date} {w}'] = row

# ---------- 七、靈魂使用說明書（本命藍圖各章）引用的本命數據 ----------
CAT = '靈魂使用說明書引用的本命數據'
SB = J('SOUL_BLUEPRINT')
RH = re.compile(r'本命' + PL + r'(?:在|位於|落在|落於)第\s*(\d+)\s*宮')
RS = re.compile(PL + r'(?:在|位於|落在|落於)' + SG + r'座?')
for w in ('jun', 'zi'):
    for i, sec in enumerate(SB[w]['sections']):
        txt = '\n'.join(texts(sec))
        for m in RNAT.finditer(txt):
            k, sg = m.groups(); ck(f'{w} 第{i+1}章 本命{k}在{sg}', SIGNS[sign_i(natal_lon(w, k))] == sg)
        for m in RH.finditer(txt):
            k, h = m.groups(); x = NAT[w]['points'].get(k)
            if x: ck(f'{w} 第{i+1}章 本命{k}在第{h}宮', x.get('house') == int(h), x.get('house'))
        for m in RS.finditer(txt):
            k, sg = m.groups()
            if '本命' in txt[max(0, m.start() - 3):m.start()] or k in ('上升', '天頂'):
                L_ = natal_lon(w, k)
                if L_ is not None:
                    ok = SIGNS[sign_i(L_)] == sg or SIGNS[sign_i((L_ - NAT[w]['vedic']['ayanamsa']) % 360)] == sg
                    ck(f'{w} 第{i+1}章 {k}在{sg}（西洋或印度）', ok)

# ---------- 八、靈魂使用說明書新章（SOUL_BOOK2）正文裡的行星位置 ----------
SB2 = {'jun': [], 'zi': []}
for _n in ('SOUL_BOOK2', 'SOUL_BOOK3', 'SOUL_BOOK4'):
    try:
        _b = J(_n); SB2['jun'] += _b['jun']; SB2['zi'] += _b['zi']
    except Exception: pass
if SB2['jun'] or SB2['zi']:
    CAT = '靈魂使用說明書引用的本命數據'
    RP = re.compile(r'你的' + PL + r'(?:點)?在' + SG + r'座\s*([\d.]+)°')
    RV = re.compile(r'印度占星(?:中|裡)，' + PL + r'(?:同樣)?在' + SG + r'座')
    for w in ('jun', 'zi'):
        for c in SB2[w]:
            txt = '\n'.join(c['paras'])
            for m in RP.finditer(txt):
                k, sg, dg = m.groups(); L_ = natal_lon(w, k)
                if L_ is None: continue
                ctx = txt[max(0, m.start() - 25):m.start()]
                if '恆星黃道' in ctx or '印度' in ctx:   # 這句說的是印度占星（恆星黃道）的位置
                    V_ = NAT[w]['vedic']; v = V_['lagna'] if k == '上升' else V_['planets'].get(k)
                    ck(f"{w} {c['t'][:8]} 印度 {k}在{sg}{dg}°", bool(v) and v['sign'] == sg and abs(v['deg'] - float(dg)) < 0.006, v and (v['sign'], v['deg']))
                else: ck(f"{w} {c['t'][:8]} {k}在{sg}{dg}°", SIGNS[sign_i(L_)] == sg and abs(L_ % 30 - float(dg)) < 0.006, round(L_ % 30, 3))
            for m in RV.finditer(txt):
                k, sg = m.groups(); v = NAT[w]['vedic']['planets'].get(k)
                if v: ck(f"{w} {c['t'][:8]} 印度 {k}在{sg}", v['sign'] == sg, v['sign'])
            for m in re.finditer(PL + r'(?:座)?\s*([\d.]+)°，第\s*(\d+)\s*宮', txt):
                k, dg, h = m.groups(); x = NAT[w]['points'].get(k)
                if x and abs(x['deg'] - float(dg)) < 0.006: ck(f"{w} {c['t'][:8]} {k}第{h}宮", x['house'] == int(h), x['house'])
            chi = None
            if c.get('topic') == 'chiron':   # 凱龍星章：用小行星星曆（seas_18.se1，路徑由 SE_EPHE_PATH 指定）重算凱龍星
                swe.set_ephe_path(os.environ.get('SE_EPHE_PATH', '')); chi = swe.calc_ut(NAT[w]['jd_ut'], swe.CHIRON, swe.FLG_SWIEPH)[0][0]
                m0 = re.search(r'凱龍星在' + SG + r'座\s*([\d.]+)°', txt)
                if m0: ck(f"{w} 凱龍星在{m0.group(1)}{m0.group(2)}°", SIGNS[sign_i(chi)] == m0.group(1) and abs(chi % 30 - float(m0.group(2))) < 0.006, round(chi % 30, 3))
            for m in re.finditer(r'與' + PL + r'(?:成|形成)?(合相|六分|四分|三分|對分)（([\d.]+)°）', txt):
                k2, aw, ob = m.groups(); pre = txt[max(0, m.start() - 60):m.start()]
                if chi is not None:
                    ok = abs(abs(adiff(chi, natal_lon(w, k2)) - ASP[ASPN.get(aw, aw)]) - float(ob)) < 0.006
                else:
                    ok = bool([a for a in NAT[w]['aspects'] if k2 in (a['a'], a['b']) and a['aspect'] == ASPN.get(aw, aw) and abs(a['orb'] - float(ob)) < 0.006])
                ck(f"{w} {c['t'][:8]} 與{k2}{aw}{ob}°", ok, ob)
            for b in c['basis']:
                ck(f"{w} {c['t'][:8]} 依據行存在", isinstance(b, str) and len(b) > 3)

# ---------- 九、共同靈魂使用說明書（SOUL_BOOK5）：合盤角距與宮位疊合重算 ----------
try: SB5 = J('SOUL_BOOK5')
except Exception: SB5 = None
if SB5:
    CAT = '共同靈魂使用說明書（合盤、宮位疊合、組合盤）'
    def _pl(w, k): return natal_lon(w, k)
    def _house(w, lon):
        cus = [h['cusp'] for h in NAT[w]['houses']]; return next(i + 1 for i in range(12) if (lon - cus[i]) % 360 < (cus[(i + 1) % 12] - cus[i]) % 360)
    for c in SB5['syn']:
        for b in c['basis']:
            m = re.match(r'均大' + PL + r'(合|六分|四分|三分|對分)姿大' + PL + r'，角距 ([\d.]+)°', b)
            if m:
                a, t, z, o = m.groups(); x, y = _pl('jun', a), _pl('zi', z)
                if x is not None and y is not None: ck(f"{c['id']} {b[:24]}", abs(abs(adiff(x, y) - ASP[t]) - float(o)) < 0.006, round(abs(adiff(x, y) - ASP[t]), 3))
            m = re.match(r'(均大|姿大)' + PL + r'（.*?）落在(均大|姿大)第 (\d+) 宮', b)
            if m:
                who, k, other, h = m.groups(); w1 = 'jun' if who == '均大' else 'zi'; w2 = 'jun' if other == '均大' else 'zi'
                x = _pl(w1, k)
                if x is not None: ck(f"{c['id']} {b[:24]}", _house(w2, x) == int(h), _house(w2, x))

# ---------- 輸出 ----------
base = json.load(open(BASE))
BC = {}
def bcat(name):
    if '宮' in name and '行運' not in name and re.match(r'(jun|zi) ', name): return '西洋本命（行星、上升、天頂、宮位、相位）'
    if re.match(r'(jun|zi) (印度|Lahiri|上升月宿|本命月宿)', name): return '印度占星（Lahiri、D1、D9、月宿、Pada、整宮制、羅喉計都、Drishti、大運）'
    if re.match(r'(jun|zi) ', name) or name.startswith('合盤') or name.startswith('組合盤'): return '西洋本命（行星、上升、天頂、宮位、相位）' if not name.startswith(('合盤', '組合盤')) else '雙人合盤與組合盤'
    if name.startswith('長期'): return '長期行運（2026–2028）'
    if re.match(r'2027-0[78]-|2027-02-(06|21) ', name) and '食' in name: return '日食與月食'
    if re.search(r'(日出|Tithi|日出時的月宿|Yoga)', name): return '每日 Panchanga（Vara、Karana、Tithi／月宿／Yoga 結束時間）'
    if re.search(r'(換座|月宿 |月相|停滯|精確|容許度邊界)', name): return '22 天事件時刻（換座、換宿、月相、停滯、精確相位）'
    if re.search(r'(個人年)', name): return '生命靈數'
    return '22 天每日行星位置與行運相位（08:00 快照）'
for nm, ok in base['all']:
    c = bcat(nm); BC.setdefault(c, [0, 0])[0 if ok else 1] += 1
for c, v in R.items(): BC.setdefault(c, [0, 0]); BC[c][0] += v[0]; BC[c][1] += v[1]
tot_p = sum(v[0] for v in BC.values()); tot_f = sum(v[1] for v in BC.values())
mcount = {nm: sum(1 for r in MATRIX.values() if r[nm]) for nm, _ in ELEM}
outside = [n for n in NOTE if n['kind'] == '超出正式容許度']
pub = {
    'verifiedAt': datetime.now().strftime('%Y-%m-%d'),
    'engines': {'primary': f'Swiss Ephemeris（pyswisseph {swe.version}，Moshier 星曆）', 'second': f'astropy {astropy.__version__}／ERFA {erfa.__version__} 內建星曆（VSOP87 與 Meeus 月球）',
                'python': platform.python_version()},
    'totals': {'pass': tot_p, 'fail': tot_f},
    'categories': [{'name': c, 'pass': v[0], 'fail': v[1]} for c, v in BC.items()],
    'articles': {'count': len(MATRIX), 'elements': [{'name': nm, 'present': mcount[nm]} for nm, _ in ELEM],
                 'claims': STAT, 'outsideRule': len(outside)},
}
json.dump(pub, open(OUT_PUB, 'w'), ensure_ascii=False, indent=1)
json.dump({'fail': DETAIL, 'notes': NOTE, 'matrix': MATRIX, 'stat': STAT}, open(OUT_PRIV, 'w'), ensure_ascii=False, indent=1)
print(f'合計：{tot_p} 項相符、{tot_f} 項不符')
for c, v in BC.items(): print(f'  {c}：{v[0]} 相符、{v[1]} 不符')
print('文章數據：', STAT); print('超出正式容許度的文章引用：', len(outside)); print('元素齊全度：', mcount)
for d in DETAIL[:40]: print(' ✗', d['cat'][:8], d['item'], d['info'][:120])
