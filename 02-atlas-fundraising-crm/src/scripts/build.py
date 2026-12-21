import csv, re, json, sys, os, math, time, urllib.request
from collections import defaultdict
csv.field_size_limit(10**9)
D = sys.argv[1]; OUT = sys.argv[2]
CACHE = os.path.join(OUT, 'geo_cache.json')
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}

def post(url, body):
    for i in range(4):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json', 'User-Agent': 'charity-data-script'})
            return json.load(urllib.request.urlopen(req, timeout=60))['result']
        except Exception as e:
            print('retry', e, file=sys.stderr); time.sleep(3)
    return []

def get(url):
    try:
        return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'charity-data-script'}), timeout=30))['result']
    except Exception:
        return None

def geo_of(r):
    if not r: return None
    return {'lat': r.get('latitude'), 'lon': r.get('longitude'), 'pc': r.get('postcode'),
            'dist': r.get('admin_district'), 'reg': r.get('region') or r.get('country'), 'nat': r.get('country')}

MOSQ = r'mosque|masjid|musjid|masjed|jamatkhana|jamat khana|imambara|imambargah|husainiya|hussainiya|jame masjid|jamia masjid|islamic cent|muslim cent|islamic society|muslim society|islamic community|muslim community|muslim association|islamic association|islamic cultural'
MADR = r'madras|madress|madrasa|darul|dar ul|dar-ul|dar al|uloom|academy|school|college|institute|seminary|quran|qur.an|hifz|tahfeez|tahfiz|jamia|jamiat|maktab|education|learning|study|studies'
KW_NAME = re.compile(r'mosque|masjid|musjid|madras|madress|darul|dar ul|dar-ul|jamia|islam|muslim|quran|qur.an|imambara|husain|hussain|jamatkhana|ummah|sunni|shia|ahl[ -]?e|ahle|anjuman|uloom|tabligh|sufi|madina|medina|makkah|mecca|bilal|noor|nur-|sakina|tawheed|tawhid|sunnah|ahmadiyya|ahlul', re.I)
KW_ACT = re.compile(r'mosque|masjid|madras|madrassa|islamic|muslim|quran|qur.an', re.I)
WOMEN = re.compile(r'women|sisters|ladies|girls|female|mothers', re.I)
MADF = re.compile(r'madras|madress|quran|qur.an|supplementary|evening class|islamic education|islamic studies|hifz|tahfeez|arabic class|maktab', re.I)

def classify(name, text):
    n = name.lower()
    if re.search(r'mosque|masjid|musjid|masjed|jamatkhana|imambara|imambargah|husainiya|hussainiya', n): return 'Masjid'
    if re.search(MADR, n): return 'Madrasah / education'
    if re.search(MOSQ, n): return 'Islamic centre'
    if re.search(r'mosque|masjid', text, re.I) and re.search(r'run|maintain|manage|operat|establish', text, re.I): return 'Masjid'
    return 'Foundation / trust'

# ---------- Charity Commission (England & Wales) ----------
hist = defaultdict(dict)
orgs = []
with open(f'{D}/cc/publicextract.charity.txt', encoding='utf-8-sig', errors='replace') as f:
    for x in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
        if x['charity_registration_status'] != 'Registered' or x['linked_charity_number'] not in ('0', ''): continue
        name = x['charity_name'].strip(); act = x['charity_activities'] or ''
        if not (KW_NAME.search(name) or KW_ACT.search(act)): continue
        if not KW_NAME.search(name) and not re.search(r'mosque|masjid|madras|islamic|muslim', act, re.I): continue
        addr = ', '.join(a for a in [x[f'charity_contact_address{i}'] for i in range(1, 6)] if a)
        def num(v):
            try: return round(float(v))
            except: return None
        orgs.append({'src': 'Charity Commission (E&W)', 'ch': x['registered_charity_number'], 'n': name.title() if name.isupper() else name,
                     'addr': addr, 'pc': (x['charity_contact_postcode'] or '').upper().strip(), 'ph': x['charity_contact_phone'], 'em': x['charity_contact_email'],
                     'web': x['charity_contact_web'], 'inc': num(x['latest_income']), 'exp': num(x['latest_expenditure']),
                     'fy': (x['latest_acc_fin_period_end_date'] or '')[:10], 'act': act[:400],
                     'w': 'Y' if WOMEN.search(act) else '', 'mad': 'Y' if MADF.search(name + ' ' + act) else '',
                     't': classify(name, act)})
best = {}
for o in orgs:
    k = (o['n'].lower(), o['pc'])
    if k not in best or (o['inc'] or 0) > (best[k]['inc'] or 0): best[k] = o
orgs = list(best.values())
nums = {o['ch'] for o in orgs}
with open(f'{D}/cc/publicextract.charity_annual_return_history.txt', encoding='utf-8-sig', errors='replace') as f:
    for x in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
        if x['registered_charity_number'] in nums and x['total_gross_income']:
            try: hist[x['registered_charity_number']][x['fin_period_end_date'][:10]] = (round(float(x['total_gross_income'])), round(float(x['total_gross_expenditure'] or 0)))
            except: pass
for o in orgs:
    h = sorted(hist.get(o['ch'], {}).items())[-6:]
    o['hist'] = [[k[:7], v[0], v[1]] for k, v in h]
print('CC', len(orgs), file=sys.stderr)

# ---------- OSCR (Scotland) ----------
with open(f'{D}/oscr/CharityExport-30-Nov-2026.csv', encoding='utf-8-sig', errors='replace') as f:
    for x in csv.DictReader(f):
        name = x['Charity Name'].strip(); txt = (x['Objectives'] or '') + ' ' + (x['What the charity is set up to do and how it does this'] or '')
        if x['Regulatory Type'] == 'Cross Border': continue
        if not (KW_NAME.search(name + ' ' + (x['Known As'] or '')) or re.search(r'mosque|masjid|madras', txt, re.I)): continue
        def num(v):
            try: return round(float(v))
            except: return None
        ye = x['Year End'] or ''
        fy = '-'.join(reversed(ye.split('/'))) if '/' in ye else ye
        orgs.append({'src': 'OSCR (Scotland)', 'ch': x['Charity Number'], 'n': name, 'addr': x['Principal Office/Trustees Address'] or '',
                     'pc': (x['Postcode'] or '').upper().strip(), 'ph': '', 'em': '', 'web': x['Website'] or '',
                     'inc': num(x['Most recent year income']), 'exp': num(x['Most recent year expenditure']), 'fy': fy,
                     'act': txt.strip()[:400], 'w': 'Y' if WOMEN.search(txt) else '', 'mad': 'Y' if MADF.search(name + ' ' + txt) else '',
                     't': classify(name, txt), 'hist': [], 'status': x['Charity Status']})
print('CC+OSCR', len(orgs), file=sys.stderr)

# ---------- geocode charity postcodes ----------
pcs = sorted({o['pc'] for o in orgs if o['pc'] and 'pc:' + o['pc'] not in cache})
for i in range(0, len(pcs), 100):
    for r in post('https://api.postcodes.io/postcodes', {'postcodes': pcs[i:i + 100]}):
        cache['pc:' + r['query']] = geo_of(r['result'])
for p in pcs:
    if cache.get('pc:' + p) is None:
        out = p.split(' ')[0] if ' ' in p else p[:-3]
        r = get(f'https://api.postcodes.io/outcodes/{out}')
        if r:
            cache['pc:' + p] = {'lat': r['latitude'], 'lon': r['longitude'], 'pc': p, 'dist': (r.get('admin_district') or [None])[0],
                                'reg': None, 'nat': (r.get('country') or [None])[0]}
json.dump(cache, open(CACHE, 'w'))
for o in orgs:
    g = cache.get('pc:' + o['pc']) or {}
    o.update({'lat': g.get('lat'), 'lon': g.get('lon'), 'dist': g.get('dist'), 'reg': g.get('reg'), 'nat': g.get('nat')})

# ---------- MuslimsInBritain directory ----------
TRAD = {'Deob': 'Deobandi', 'Brel': 'Barelvi', 'Salf': 'Salafi', 'Shia': 'Shia', 'Sufi': 'Sufi', 'Maud': 'Islamic Movement (Maududi)', 'Mix': 'Mixed'}
COMM = {'Pkstn': 'Pakistani', 'Bangla': 'Bangladeshi', 'Gujrti': 'Gujarati', 'Arab': 'Arab', 'Turk': 'Turkish', 'Tamil': 'Tamil', 'multi': 'Multi-ethnic'}
mib = []
for row in csv.reader(open(f'{D}/mosques.csv', encoding='utf-8', errors='replace')):
    if len(row) < 3: continue
    lon, lat, s = float(row[0]), float(row[1]), row[2]
    tags = ''.join(re.findall(r'\[([^]]*)\]', s)); rest = re.sub(r'\[[^]]*\]', '', s).lstrip('*? ').strip()
    m = re.match(r'(\d*)(.*)', tags); cap = int(m.group(1)) if m.group(1) else None; t = m.group(2)
    women = 'N' if 'NoW' in t else ('Y' if re.search(r'W(?!o)', t.replace('NoW', '')) else '')
    parts = [p.strip() for p in rest.split('. ')]
    ph = parts[-1] if parts and re.fullmatch(r'[\d +]{7,}', parts[-1]) else ''
    body = parts[:-1] if ph else parts
    name = body[0] if body else rest; addr = ', '.join(body[1:]).rstrip('. ')
    kind = 'Prayer room' if re.search(r'Stdnt|multi', t) or re.search(r'prayer room|multi-faith|multifaith|university|students', name, re.I) else ('Madrasah / education' if re.search(r'madras|madress|academy|uloom|school|institute|college', name, re.I) else 'Masjid')
    mib.append({'src': 'MuslimsInBritain directory', 'n': name, 'addr': addr, 'ph': ph, 'lat': lat, 'lon': lon, 'cap': cap, 'w': women,
                'trad': ', '.join(v for k, v in TRAD.items() if k in t) , 'comm': ', '.join(v for k, v in COMM.items() if k in t and not (k == 'multi' and 'Stdnt' in t)),
                'jum': 'Friday only' if re.search(r'(?<!N)J', t.replace('Jmulti', 'J')) else ('No Friday prayer' if 'NJ' in t else ''),
                'irreg': 'Y' if 'Irreg' in t else '', 't': kind, 'mad': 'Y' if kind == 'Madrasah / education' else ''})
todo = [m for m in mib if f"ll:{m['lat']:.5f},{m['lon']:.5f}" not in cache]
for i in range(0, len(todo), 100):
    chunk = todo[i:i + 100]
    res = post('https://api.postcodes.io/postcodes', {'geolocations': [{'longitude': m['lon'], 'latitude': m['lat'], 'radius': 2000, 'limit': 1} for m in chunk]})
    for m, r in zip(chunk, res):
        cache[f"ll:{m['lat']:.5f},{m['lon']:.5f}"] = geo_of(r['result'][0]) if r.get('result') else None
json.dump(cache, open(CACHE, 'w'))
for m in mib:
    g = cache.get(f"ll:{m['lat']:.5f},{m['lon']:.5f}") or {}
    m.update({'pc': g.get('pc', ''), 'dist': g.get('dist'), 'reg': g.get('reg'), 'nat': g.get('nat')})

# ---------- match directory mosques to charity records ----------
STOP = set('the of and for in uk trust centre center islamic muslim mosque masjid jamia jame community association society cultural education welfare charitable foundation e ul al el limited ltd cio'.split())
def toks(s): return {w for w in re.findall(r'[a-z]{3,}', s.lower()) if w not in STOP}
def dist_m(a, b):
    return 6371000 * math.hypot(math.radians(b['lat'] - a['lat']) * 1, math.radians(b['lon'] - a['lon']) * math.cos(math.radians(a['lat'])))
grid = defaultdict(list)
for o in orgs:
    if o['lat']: grid[(round(o['lat'], 2), round(o['lon'], 2))].append(o)
used = set()
cands = []
for i, m in enumerate(mib):
    if m['t'] == 'Prayer room': continue
    near = [o for dl in (-0.01, 0, 0.01) for dn in (-0.01, 0, 0.01) for o in grid.get((round(m['lat'] + dl, 2), round(m['lon'] + dn, 2)), [])]
    mt = toks(m['n'])
    for o in near:
        d = dist_m(m, o); ov = len(mt & toks(o['n']))
        if (d < 300 and ov) or (d < 60 and o['t'] in ('Masjid', 'Islamic centre')):
            cands.append((-(ov * 1000) + d, i, o['ch']))
byid = {o['ch']: o for o in orgs}
for score, i, ch in sorted(cands):
    m = mib[i]
    if 'ch' in m or ch in used: continue
    o = byid[ch]; used.add(ch)
    m.update({k: o[k] for k in ('ch', 'inc', 'exp', 'fy', 'hist', 'em', 'web', 'act') if o.get(k) not in (None, '')})
    m['chname'] = o['n']; m['src'] = 'Directory + ' + o['src']
    if o.get('mad'): m['mad'] = 'Y'
    if not m['ph'] and o['ph']: m['ph'] = o['ph']
    if not m['w'] and o['w']: m['w'] = 'Y'
print('matched', len(used), file=sys.stderr)

mib = [m for m in mib if m.get('nat')]
allrows = mib + [o for o in orgs if o['ch'] not in used]
for r in allrows:
    r['nat'] = r.get('nat') or 'Unknown'
    r['reg'] = r.get('reg') or r['nat']
    r['dist'] = r.get('dist') or 'Unknown'
    h = (r.get('hist') or [])[-3:]   # last three filed years only: matches the 3-year columns
    if len(h) >= 2 and h[0][1]:
        r['tr'] = round((h[-1][1] - h[0][1]) / h[0][1] * 100)
    for k in list(r):
        if r[k] in (None, '', []): del r[k]
    if 'lat' in r: r['lat'] = round(r['lat'], 5); r['lon'] = round(r['lon'], 5)
json.dump(allrows, open(os.path.join(OUT, 'data.json'), 'w'), separators=(',', ':'))
from collections import Counter
print(len(allrows), Counter(r['t'] for r in allrows), Counter(r['nat'] for r in allrows), file=sys.stderr)
