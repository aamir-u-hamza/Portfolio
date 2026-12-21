import json, re, sys, os, urllib.request, urllib.parse, ssl, html
from concurrent.futures import ThreadPoolExecutor, as_completed
DATA, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(DATA))
sites = [(r['id'], r['web'].strip()) for r in d if r.get('web')]
CTX = ssl.create_default_context(); CTX.check_hostname = False; CTX.verify_mode = ssl.CERT_NONE
UA = {'User-Agent': 'Mozilla/5.0 (compatible; charity-research-script)', 'Accept': 'text/html'}
STRONG = re.compile(r"(collection[s]?\s*(application|request|form|permission|booking|policy|procedure|guidelines)|charity\s+collection|fundrais\w*\s+(application|request|form|policy|booking)|appeal[s]?\s+(application|request|form|booking|policy)|(request|apply|book)\s+(for\s+)?(an?\s+)?(appeal|collection)|external\s+(charit\w+|collection|appeal)s?|collect(ing|ion)s?\s+at\s+(the\s+)?(masjid|mosque)|jumu.?ah\s+(appeal|collection)s?\s+(request|booking|form))", re.I)
WEAK = re.compile(r"\b(collections|charity appeals|fundraising|appeals)\b", re.I)
FOLLOW = re.compile(r"collect|fundrais|appeal|charit|form|service|book|contact|policy|polic", re.I)
FORMHOST = re.compile(r"docs\.google\.com/forms|forms\.gle|jotform|typeform|wufoo|cognitoforms|formstack|microsoft\.com/.*forms|forms\.office|\.pdf($|\?)|\.docx?($|\?)", re.I)
def norm(u):
    u = u.strip()
    if not re.match(r'^https?://', u, re.I): u = 'http://' + u
    return u
def get(u):
    req = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(req, timeout=12, context=CTX) as r:
        if 'html' not in (r.headers.get('Content-Type') or 'html'): return r.geturl(), ''
        return r.geturl(), r.read(400000).decode('utf-8', 'replace')
def links(base, h):
    out = []
    for m in re.finditer(r'<a\b[^>]*href=["\']([^"\'#]+)["\'][^>]*>(.*?)</a>', h, re.I | re.S):
        href = urllib.parse.urljoin(base, html.unescape(m.group(1)).strip())
        text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', m.group(2)))).strip()[:120]
        if href.startswith('http'): out.append((href, text))
    return out
def text_of(h):
    h = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h, flags=re.S | re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h)))
def scan(nid, web):
    res = {'id': nid, 'ok': False}
    try:
        base, h = get(norm(web)); res['ok'] = True
    except Exception as e:
        res['err'] = type(e).__name__; return res
    host = urllib.parse.urlparse(base).netloc
    found = []
    def check(page, h):
        for href, t in links(page, h):
            s = t + ' ' + href.replace('-', ' ').replace('_', ' ')
            if STRONG.search(s) or (FORMHOST.search(href) and re.search(r'collect|appeal|fundrais|charit', s, re.I)):
                found.append({'u': href, 't': t or href.rsplit('/', 1)[-1], 'k': 'link', 'form': bool(FORMHOST.search(href))})
        m = STRONG.search(text_of(h))
        if m: found.append({'u': page, 't': m.group(0)[:80], 'k': 'text', 'form': False})
    check(base, h)
    if not found:
        cand = []
        for href, t in links(base, h):
            if urllib.parse.urlparse(href).netloc == host and FOLLOW.search(t + ' ' + href) and href not in cand: cand.append(href)
        for u in cand[:3]:
            try:
                pu, ph = get(u); check(pu, ph)
                if found: break
            except Exception: pass
    if not found and WEAK.search(text_of(h)): res['weak'] = True
    seen = set(); uniq = []
    for f in found:
        if f['u'] not in seen: seen.add(f['u']); uniq.append(f)
    uniq.sort(key=lambda f: (not f['form'], f['k'] != 'link'))
    res['found'] = uniq[:3]
    return res
results = []
with ThreadPoolExecutor(24) as ex:
    futs = [ex.submit(scan, i, w) for i, w in sites]
    for n, f in enumerate(as_completed(futs), 1):
        results.append(f.result())
        if n % 100 == 0: print(n, file=sys.stderr, flush=True)
json.dump(results, open(OUT, 'w'))
ok = sum(r['ok'] for r in results); hit = sum(bool(r.get('found')) for r in results)
print('sites', len(results), 'reachable', ok, 'process found', hit, 'weak', sum(bool(r.get('weak')) for r in results))
