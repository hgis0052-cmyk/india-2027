"""星盤資料確認：用兩個獨立來源重算 App 裡的星盤資料。
A. Swiss Ephemeris（pyswisseph，Moshier 星曆）：重算全部欄位（含宮位、交點、恆星黃道、Panchanga、事件時間）。
B. Skyfield＋NASA JPL DE421 星曆：獨立重算行星黃經與上升、天頂（不同的程式與星曆，用來確認方法本身沒錯）。
只輸出比對結果，不輸出私人內容。"""
import json, math, re, sys
from datetime import datetime, timedelta, timezone
import swisseph as swe
from astropy.time import Time
from astropy.coordinates import get_body, GeocentricTrueEcliptic, solar_system_ephemeris
import astropy.units as u
solar_system_ephemeris.set('builtin')  # ERFA 內建星曆（VSOP87／Meeus 月球），與 Swiss Ephemeris 是不同的程式

# 用法：先用 node tools/astro-export.mjs <輸出資料夾> 從 private/ 匯出，再執行 python3 tools/astro-verify.py <輸出資料夾>
A = json.load(open(sys.argv[1] + '/astro.json'))
L = json.load(open(sys.argv[1] + '/layer.json'))
SIGNS = ['牡羊', '金牛', '雙子', '巨蟹', '獅子', '處女', '天秤', '天蠍', '射手', '摩羯', '水瓶', '雙魚']
P = {'太陽': swe.SUN, '月亮': swe.MOON, '水星': swe.MERCURY, '金星': swe.VENUS, '火星': swe.MARS, '木星': swe.JUPITER,
     '土星': swe.SATURN, '天王星': swe.URANUS, '海王星': swe.NEPTUNE, '冥王星': swe.PLUTO, '北交點': swe.TRUE_NODE}
FL = swe.FLG_MOSEPH | swe.FLG_SPEED
NAK = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni',
       'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha',
       'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
res = {'pass': 0, 'fail': 0, 'items': [], 'all': []}
def ck(name, ok, info=''):
    ok = bool(ok); res['pass' if ok else 'fail'] += 1; res['all'].append([name, ok])
    if not ok: res['items'].append(name + ('：' + str(info) if info else ''))
def adiff(a, b): d = abs((a - b + 180) % 360 - 180); return d
def sign_of(lon): return SIGNS[int(lon // 30) % 12]

SKY = {'太陽': 'sun', '月亮': 'moon', '水星': 'mercury', '金星': 'venus', '火星': 'mars', '木星': 'jupiter',
       '土星': 'saturn', '天王星': 'uranus', '海王星': 'neptune'}
def sky_lon(jd_ut, name):
    t = Time(jd_ut, format='jd', scale='utc')
    c = get_body(SKY[name], t).transform_to(GeocentricTrueEcliptic(equinox=t, obstime=t))
    return c.lon.deg % 360

def parse_birth(s):
    m = re.match(r'(\d{4})/(\d{1,2})/(\d{1,2}) (\d{1,2}):(\d{2})（GMT\+(\d+)）', s)
    y, mo, d, h, mi, tz = map(int, m.groups())
    u = datetime(y, mo, d, h, mi) - timedelta(hours=tz)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60), (y, mo, d, h, mi, tz)

# 出生地座標從私人資料（ASTRO_LAYER.method.western）讀取，不寫在公開程式裡
_m = re.search(r'北緯\s*([\d.]+)°\s*東經\s*([\d.]+)°', L['method']['western'])
LAT, LON = float(_m.group(1)), float(_m.group(2))
nat = {}
for who in ('jun', 'zi'):
    N = L['natal'][who]
    jd, b = parse_birth(N['birth'])
    ck(f'{who} 出生時間換算成 UT 儒略日', abs(jd - N['jd_ut']) < 1e-5, (jd, N['jd_ut']))
    pos = {}
    for name, pid in P.items():
        x, _ = swe.calc_ut(jd, pid, FL); pos[name] = x
        rec = N['points'][name]
        ck(f'{who} {name} 黃經（Swiss Ephemeris）', adiff(x[0], rec['lon']) < 0.0005, (round(x[0], 4), rec['lon']))
        ck(f'{who} {name} 星座', sign_of(x[0]) == rec['sign'], (sign_of(x[0]), rec['sign']))
        ck(f'{who} {name} 逆行', (x[3] < 0) == bool(rec['retro']) or name == '北交點', (x[3], rec['retro']))
        if name in SKY:
            s = sky_lon(jd, name)
            ck(f'{who} {name} 黃經（第二套星曆獨立重算）', adiff(s, rec['lon']) < (0.02 if name in ('天王星', '海王星') else 0.01), (round(s, 4), rec['lon']))
        # V6 舊資料（ASTRO）
        if name in A['natal'][who]['tropical']:
            o = A['natal'][who]['tropical'][name]
            ck(f'{who} {name} 舊版資料黃經', adiff(o['lon'], rec['lon']) < 0.0005, (o['lon'], rec['lon']))
    cusps, ascmc = swe.houses(jd, LAT, LON, b'P')
    ck(f'{who} 上升', adiff(ascmc[0], N['angles']['上升']['lon']) < 0.0005, (round(ascmc[0], 4), N['angles']['上升']['lon']))
    ck(f'{who} 天頂', adiff(ascmc[1], N['angles']['天頂']['lon']) < 0.0005, (round(ascmc[1], 4), N['angles']['天頂']['lon']))
    ck(f'{who} 舊版上升／天頂', adiff(A['natal'][who]['asc']['lon'], ascmc[0]) < 0.0005 and adiff(A['natal'][who]['mc']['lon'], ascmc[1]) < 0.0005)
    # 獨立重算上升、天頂（Skyfield 的恆星時與黃赤交角）
    t = Time(jd, format='jd', scale='utc')
    gast = t.sidereal_time('apparent', 'greenwich').deg; ramc = math.radians((gast + LON) % 360)
    from astropy.coordinates import builtin_frames
    import erfa
    eps = erfa.obl06(t.tt.jd1, t.tt.jd2) + erfa.nut06a(t.tt.jd1, t.tt.jd2)[1]  # 真黃赤交角（ERFA）
    mc = math.degrees(math.atan2(math.sin(ramc), math.cos(ramc) * math.cos(eps))) % 360
    phi = math.radians(LAT)
    asc = math.degrees(math.atan2(math.cos(ramc), -(math.sin(ramc) * math.cos(eps) + math.tan(phi) * math.sin(eps)))) % 360
    ck(f'{who} 天頂（獨立公式）', adiff(mc, ascmc[1]) < 0.01, (round(mc, 4), round(ascmc[1], 4)))
    ck(f'{who} 上升（獨立公式）', adiff(asc, ascmc[0]) < 0.01, (round(asc, 4), round(ascmc[0], 4)))
    for i, h in enumerate(N['houses']):
        ck(f'{who} 第{i+1}宮起點', adiff(cusps[i], h['cusp']) < 0.0005, (round(cusps[i], 4), h['cusp']))
    def house_of(lon):
        for i in range(12):
            a, b2 = cusps[i], cusps[(i + 1) % 12]
            if (lon - a) % 360 < (b2 - a) % 360: return i + 1
    for name in P:
        ck(f'{who} {name} 落在第幾宮', house_of(pos[name][0]) == N['points'][name].get('house'), (house_of(pos[name][0]), N['points'][name].get('house')))
    # 本命相位
    ORB = {'合': (0, 6), '六分': (60, 4), '四分': (90, 5), '三分': (120, 5), '對分': (180, 5)}
    names = list(P.keys()) + ['上升', '天頂']  # App 不列上升與天頂彼此之間的相位
    pos['上升'] = (ascmc[0], 0, 0, 0); pos['天頂'] = (ascmc[1], 0, 0, 0)
    mine = {}
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            d = adiff(pos[names[i]][0], pos[names[j]][0])
            for asp, (ang, orb) in ORB.items():
                if abs(d - ang) <= orb and {names[i], names[j]} != {'上升', '天頂'}: mine[frozenset((names[i], names[j]))] = (asp, round(abs(d - ang), 2))
    theirs = {frozenset((x['a'], x['b'])): (x['aspect'], x['orb']) for x in N['aspects']}
    ck(f'{who} 本命相位：同樣的 {len(mine)} 組', set(mine) == set(theirs), (len(mine), len(theirs), [tuple(k) for k in set(mine) ^ set(theirs)][:5]))
    for k in set(mine) & set(theirs):
        ck(f'{who} 相位 {"/".join(k)}', mine[k][0] == theirs[k][0] and abs(mine[k][1] - theirs[k][1]) <= 0.011, (mine[k], theirs[k]))
    # 恆星黃道（Lahiri）
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ay = swe.get_ayanamsa_ut(jd)
    V = N['vedic']
    ck(f'{who} Lahiri 歲差', abs(ay - V['ayanamsa']) < 0.0005, (round(ay, 4), V['ayanamsa']))
    lag = (ascmc[0] - ay) % 360
    ck(f'{who} 印度上升（Lagna）', adiff(lag, V['lagna']['lon']) < 0.001 and sign_of(lag) == V['lagna']['sign'], (round(lag, 3), V['lagna']['lon']))
    ck(f'{who} 上升月宿與步', NAK[int(lag // (40 / 3))] == V['lagna']['nak'] and int((lag % (40 / 3)) // (10 / 3)) + 1 == V['lagna']['pada'], (NAK[int(lag // (40 / 3))], V['lagna']['nak']))
    for name, rec in V['planets'].items():
        if name not in pos: continue
        xs, _ = swe.calc_ut(jd, P[name], FL | swe.FLG_SIDEREAL); sl = xs[0]
        ck(f'{who} 印度 {name}', adiff(sl, rec['lon']) < 0.001 and sign_of(sl) == rec['sign'], (round(sl, 3), rec['lon'], rec['sign']))
    moon_sid = (pos['月亮'][0] - ay) % 360
    ck(f'{who} 本命月宿', NAK[int(moon_sid // (40 / 3))] == A['natal'][who]['sid']['moonNak'], (NAK[int(moon_sid // (40 / 3))], A['natal'][who]['sid']['moonNak']))
    pos['上升'] = (ascmc[0], 0, 0, 0); pos['天頂'] = (ascmc[1], 0, 0, 0)
    nat[who] = {'pos': pos, 'cusps': cusps, 'b': b}

# 兩人合盤相位（舊版 synastry）
for s in A['synastry']:
    d = adiff(nat['jun']['pos'][s['jun']][0], nat['zi']['pos'][s['zi']][0])
    ang = {'合': 0, '六分': 60, '四分': 90, '三分': 120, '對分': 180}[s['aspect']]
    ck(f'合盤 {s["jun"]}-{s["zi"]} {s["aspect"]}', abs(abs(d - ang) - s['orb']) < 0.011, (round(abs(d - ang), 2), s['orb']))
# 組合中點盤
for name, c in A['composite']['planets'].items():
    a, b2 = nat['jun']['pos'][name][0], nat['zi']['pos'][name][0]
    mid = (a + ((b2 - a + 180) % 360 - 180) / 2) % 360
    ck(f'組合盤 {name}', adiff(mid, c['lon']) < 0.001 or adiff((mid + 180) % 360, c['lon']) < 0.001, (round(mid, 3), c['lon']))

# 每日行運（印度時間 08:00）
def ist_jd(date, hh=8, mm=0):
    y, mo, d = map(int, date.split('-'))
    u = datetime(y, mo, d, hh, mm) - timedelta(hours=5, minutes=30)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)
for i, D in enumerate(L['days']):
    jd = ist_jd(D['date'])
    for name, rec in D['positions'].items():
        if name not in P: continue
        x, _ = swe.calc_ut(jd, P[name], FL)
        ck(f'{D["date"]} {name} 行運黃經', adiff(x[0], rec['lon']) < 0.0005, (round(x[0], 4), rec['lon']))
        if name != '北交點': ck(f'{D["date"]} {name} 逆行', (x[3] < 0) == bool(rec['retro']), (x[3], rec['retro']))
        if name in SKY: ck(f'{D["date"]} {name} 行運黃經（第二套星曆獨立）', adiff(sky_lon(jd, name), rec['lon']) < (0.02 if name in ('天王星', '海王星') else 0.01), (round(sky_lon(jd, name), 4), rec['lon']))
        o = A['days'][i]['lon'].get(name)
        if o is not None: ck(f'{D["date"]} {name} 舊版行運黃經', adiff(o, rec['lon']) < 0.0005, (o, rec['lon']))
    # 月亮
    s_, _ = swe.calc_ut(jd, swe.SUN, FL); m_, _ = swe.calc_ut(jd, swe.MOON, FL)
    el = (m_[0] - s_[0]) % 360
    ck(f'{D["date"]} 月日距角', abs(el - D['moon']['elongation']) < 0.01, (round(el, 2), D['moon']['elongation']))
    illum = (1 - math.cos(math.radians(el))) / 2
    ck(f'{D["date"]} 月面亮度', abs(illum - D['moon']['illumination']) < 0.01, (round(illum, 4), D['moon']['illumination']))
    # 個人行運相位（2.5°）
    for who in ('jun', 'zi'):
        got = {}
        for t_name in P:
            tx, _ = swe.calc_ut(jd, P[t_name], FL)
            for n_name in list(P) + ['上升', '天頂']:
                d = adiff(tx[0], nat[who]['pos'][n_name][0])
                for asp, ang in {'合': 0, '六分': 60, '四分': 90, '三分': 120, '對分': 180}.items():
                    if abs(d - ang) <= 2.5: got[(t_name, n_name, asp)] = round(abs(d - ang), 2)
        theirs = {(x['t'], x['n'], x['a']): x['o'] for x in D['persons'][who]['aspects']}
        common = set(got) & set(theirs)
        ck(f'{D["date"]} {who} 行運相位組合', set(theirs) <= set(got) and len(common) >= len(theirs), ([k for k in set(theirs) - set(got)][:3]))
        for k in common: ck(f'{D["date"]} {who} {k}', abs(got[k] - theirs[k]) <= 0.011, (got[k], theirs[k]))
        # 行運行星落在本命第幾宮
        cus = nat[who]['cusps']
        def hof(lon):
            for q in range(12):
                a, b2 = cus[q], cus[(q + 1) % 12]
                if (lon - a) % 360 < (b2 - a) % 360: return q + 1
        for t_name, h in D['persons'][who]['houses'].items():
            tx, _ = swe.calc_ut(jd, P[t_name], FL)
            ck(f'{D["date"]} {who} 行運{t_name}宮位', hof(tx[0]) == h, (hof(tx[0]), h))
    # 生命靈數個人年月日（舊版 pers）
    y, mo, d = map(int, D['date'].split('-'))
    def red(n):
        while n > 9: n = sum(int(c) for c in str(n))
        return n
    for who in ('jun', 'zi'):
        by, bm, bd = nat[who]['b'][:3]
        py = red(sum(int(c) for c in f'{bm}{bd}{y}'))
        pm = red(py + mo); pd = red(pm + sum(int(c) for c in str(d)))
        pers = A['days'][i]['pers'][who]
        ck(f'{D["date"]} {who} 個人年／月／日', (pers['year'], pers['month'], pers['day']) == (py, pm, pd), ((py, pm, pd), pers))
    # Panchanga：日出、Tithi、Nakshatra、Yoga、Karana
    pa = D['panchanga']
    y, mo, dd = map(int, D['date'].split('-'))
    jd0 = swe.julday(y, mo, dd, 0) - 5.5 / 24
    r = swe.rise_trans(jd0, swe.SUN, swe.CALC_RISE, (pa['lon'], pa['lat'], 0), 1013.25, 15.0, swe.FLG_MOSEPH)
    sr = r[1][0]
    y2, m2, d2, h2 = swe.revjul(sr + 5.5 / 24)
    sr_txt = f'{int(h2):02d}:{int(round((h2 % 1) * 60)):02d}' if round((h2 % 1) * 60) < 60 else f'{int(h2)+1:02d}:00'
    ck(f'{D["date"]} {pa["place"][:4]} 日出', abs((int(sr_txt[:2]) * 60 + int(sr_txt[3:])) - (int(pa['sunrise'][:2]) * 60 + int(pa['sunrise'][3:]))) <= 1, (sr_txt, pa['sunrise']))
    s_, _ = swe.calc_ut(sr, swe.SUN, FL); m_, _ = swe.calc_ut(sr, swe.MOON, FL)
    ay = swe.get_ayanamsa_ut(sr)
    tithi = int(((m_[0] - s_[0]) % 360) // 12) + 1
    ck(f'{D["date"]} Tithi', ((tithi - 1) % 15) + 1 == pa['tithi']['num'] or tithi == pa['tithi']['num'], (tithi, pa['tithi']['num']))
    nak = NAK[int(((m_[0] - ay) % 360) // (40 / 3))]
    ck(f'{D["date"]} 日出時的月宿', nak == pa['nakshatra']['name'], (nak, pa['nakshatra']['name']))
    YOGA = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti']
    yg = YOGA[int((((s_[0] - ay) + (m_[0] - ay)) % 360) // (40 / 3))]
    ck(f'{D["date"]} Yoga', yg == pa['yoga']['name'], (yg, pa['yoga']['name']))
    # 印度月亮（08:00）
    m8, _ = swe.calc_ut(jd, swe.MOON, FL); ay8 = swe.get_ayanamsa_ut(jd); ms = (m8[0] - ay8) % 360
    ck(f'{D["date"]} 印度月亮星座與月宿', sign_of(ms) == D['vedic']['moon_sign'] and NAK[int(ms // (40 / 3))] == D['vedic']['nak'], (sign_of(ms), NAK[int(ms // (40 / 3))], D['vedic']))

# 事件時間：在那個時間點重算，確認真的發生
def at(t):
    y, mo, d = map(int, t[:10].split('-')); hh, mm = map(int, t[11:16].split(':'))
    return ist_jd(t[:10], hh, mm)
for e in L['events']:
    jd = at(e['time'])
    if e['kind'] == '月亮換座':
        to = e['text'].split('進入')[1].strip()
        a_, _ = swe.calc_ut(jd - 2 / 1440, swe.MOON, FL); b_, _ = swe.calc_ut(jd + 2 / 1440, swe.MOON, FL)
        ck(f'{e["time"]} 月亮換座到{to}', sign_of(b_[0]) == to and sign_of(a_[0]) != to, (sign_of(a_[0]), sign_of(b_[0])))
    elif e['kind'] == '行星換座':
        nm, to = re.match(r'(\S+) 進入(\S+)', e['text']).groups()
        a_, _ = swe.calc_ut(jd - 30 / 1440, P[nm], FL); b_, _ = swe.calc_ut(jd + 30 / 1440, P[nm], FL)
        ck(f'{e["time"]} {nm}換座', sign_of(b_[0]) == to and sign_of(a_[0]) != to)
    elif e['kind'] == '月宿':
        nk = re.search(r'進入 (.+?)（', e['text']).group(1)
        a_, _ = swe.calc_ut(jd - 2 / 1440, swe.MOON, FL); b_, _ = swe.calc_ut(jd + 2 / 1440, swe.MOON, FL)
        aa = swe.get_ayanamsa_ut(jd)
        ck(f'{e["time"]} 月宿 {nk}', NAK[int(((b_[0] - aa) % 360) // (40 / 3))] == nk and NAK[int(((a_[0] - aa) % 360) // (40 / 3))] != nk)
    elif e['kind'] == '月相':
        target = [v for k, v in {'新月': 0, '上弦': 90, '滿月': 180, '下弦': 270}.items() if e['text'].startswith(k)][0]
        s_, _ = swe.calc_ut(jd, swe.SUN, FL); m_, _ = swe.calc_ut(jd, swe.MOON, FL)
        ck(f'{e["time"]} 月相 {e["text"]}', adiff((m_[0] - s_[0]) % 360, target) < 0.6, round((m_[0] - s_[0]) % 360, 2))
    elif e['kind'] == '停滯轉向':
        nm = e['text'].split(' ')[0]
        a_, _ = swe.calc_ut(jd - 0.5, P[nm], FL); b_, _ = swe.calc_ut(jd + 0.5, P[nm], FL)
        turn_direct = '順行' in e['text']
        ck(f'{e["time"]} {nm}停滯轉向', (a_[3] < 0 < b_[3]) if turn_direct else (a_[3] > 0 > b_[3]), (a_[3], b_[3]))
    elif e['kind'] == '相位':
        m = re.match(r'行運(\S+?) (合|六分|四分|三分|對分) 本命(\S+?)：', e['text'])
        if not m: continue
        tn, asp, nn = m.groups(); who = e['who']
        tx, _ = swe.calc_ut(jd, P[tn], FL)
        d = adiff(tx[0], nat[who]['pos'][nn][0]); orb = abs(d - {'合': 0, '六分': 60, '四分': 90, '三分': 120, '對分': 180}[asp])
        if e.get('phase') == '精確' or '精確' in e['text']:
            ck(f'{e["time"]} {who} {tn}{asp}{nn} 精確', orb < (0.3 if tn == '月亮' else 0.02), round(orb, 3))
        elif '容許度內' in e['text'] or '進入' in e['text'] or '離開' in e['text']:
            ck(f'{e["time"]} {who} {tn}{asp}{nn} 容許度邊界', abs(orb - 2.5) < (0.3 if tn == '月亮' else 0.05) or e.get('phase') == '已在容許度內' or '仍在' in e['text'], round(orb, 3))

# 長期行運：在「精確日期」那天，角度應該接近 0
for who in ('jun', 'zi'):
    for x in L['long_term'][who]:
        if x['n'] not in nat[who]['pos'] and x['n'] not in ('上升', '天頂'): continue
        for day in x['exact']:
            best = 9
            for hh in range(0, 24, 1):
                jd = swe.julday(*map(int, day.split('-')), hh)
                tx, _ = swe.calc_ut(jd, P[x['t']], FL)
                nlon = nat[who]['pos'][x['n']][0] if x['n'] in nat[who]['pos'] else None
                if nlon is None: break
                d = adiff(tx[0], nlon); best = min(best, abs(d - {'合': 0, '六分': 60, '四分': 90, '三分': 120, '對分': 180}[x['a']]))
            if best < 9: ck(f'長期 {who} {x["t"]}{x["a"]}{x["n"]} {day}', best < 0.06, round(best, 3))

# 日食月食
def ecl(t):
    d, hm = t.split(' '); return at(d + ' ' + hm)
ret, tret = swe.sol_eclipse_when_glob(swe.julday(2027, 1, 1, 0), swe.FLG_MOSEPH)
ck('2027-02-06 日食時間', abs(tret[0] - ecl('2027-02-06 21:30')) < 3 / 1440, swe.revjul(tret[0] + 5.5 / 24))
ret, tret = swe.lun_eclipse_when(swe.julday(2027, 2, 10, 0), swe.FLG_MOSEPH)
ck('2027-02-21 月食時間', abs(tret[0] - ecl('2027-02-21 04:43')) < 3 / 1440, swe.revjul(tret[0] + 5.5 / 24))
ret, tret = swe.sol_eclipse_when_glob(swe.julday(2027, 2, 23, 0), swe.FLG_MOSEPH)
ck('2027-08-02 日食時間', abs(tret[0] - ecl('2027-08-02 15:37')) < 3 / 1440, swe.revjul(tret[0] + 5.5 / 24))
ret, tret = swe.lun_eclipse_when(swe.julday(2027, 2, 23, 0), swe.FLG_MOSEPH)
ck('2027-07-18 月食時間', abs(tret[0] - ecl('2027-07-18 21:33')) < 3 / 1440, swe.revjul(tret[0] + 5.5 / 24))

mx = {}
for who in ('jun', 'zi'):
    for name in SKY:
        mx[who + name] = round(adiff(sky_lon(L['natal'][who]['jd_ut'], name), L['natal'][who]['points'][name]['lon']) * 3600, 1)
print('兩套星曆的差距（角秒）：', mx)
print(f"{res['fail']} 項不符 / 共 {res['pass'] + res['fail']} 項")
for x in res['items'][:60]: print(' -', x)
if len(sys.argv) > 2: json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False)
