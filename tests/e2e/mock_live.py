# 測試用的假天氣／空氣／匯率回應（只在電腦測試中攔截，不會連到真正的服務）
import json, urllib.parse, datetime
def _ll(url):
    q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
    return [float(x) for x in q['latitude'][0].split(',')], [float(x) for x in q['longitude'][0].split(',')]
def days(start, n):
    d = datetime.date.fromisoformat(start); return [(d + datetime.timedelta(i)).isoformat() for i in range(n)]
def wx_body(url, start='2027-02-16'):
    la, lo = _ll(url); out = []
    for i, (a, b) in enumerate(zip(la, lo)):
        t = days(start, 16)
        out.append({'latitude': a, 'longitude': b, 'timezone': 'Asia/Kolkata',
            'current': {'time': start + 'T13:45', 'interval': 900, 'temperature_2m': 20.0 + i, 'apparent_temperature': 19.4 + i, 'relative_humidity_2m': 55, 'weather_code': [0, 2, 3, 61, 0, 1, 45][i % 7], 'wind_speed_10m': 7.2},
            'daily': {'time': t, 'weather_code': [0] * 16, 'temperature_2m_max': [28.0 + i] * 16, 'temperature_2m_min': [12.0 + i] * 16, 'precipitation_probability_max': [10] * 15 + [None], 'uv_index_max': [6.5] * 16}})
    return out if len(out) > 1 else out[0]
def aq_body(url, start='2027-02-22'):
    la, lo = _ll(url); out = []
    for i, (a, b) in enumerate(zip(la, lo)):
        ht = [d + 'T%02d:00' % h for d in days(start, 5) for h in range(24)]
        out.append({'latitude': a, 'longitude': b, 'current': {'time': start + 'T13:00', 'us_aqi': 165 + i, 'pm2_5': 80, 'pm10': 140},
            'hourly': {'time': ht, 'us_aqi': [100 + (k % 24) * 5 + i for k in range(len(ht))]}})
    return out if len(out) > 1 else out[0]
FX = {'result': 'success', 'provider': 'https://www.exchangerate-api.com', 'time_last_update_unix': 1798934551, 'time_last_update_utc': 'Sun, 27 Dec 2026 00:02:31 +0000', 'base_code': 'TWD', 'rates': {'TWD': 1, 'INR': 2.815123, 'USD': 0.030272}}
SEEN = []
def install(ctx, fail=False, start='2027-02-16'):
    def h(route, req):
        SEEN.append(req.url)
        if fail: return route.abort('internetdisconnected')
        u = req.url
        if 'air-quality-api.open-meteo.com' in u: body = aq_body(u)
        elif 'api.open-meteo.com' in u: body = wx_body(u, start)
        else: body = FX
        route.fulfill(status=200, body=json.dumps(body), headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
    for pat in ('https://api.open-meteo.com/**', 'https://air-quality-api.open-meteo.com/**', 'https://open.er-api.com/**'):
        ctx.unroute(pat); ctx.route(pat, h)
