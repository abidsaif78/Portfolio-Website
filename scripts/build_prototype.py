"""Build an interactive prototype (screen images + tap targets) from a FigCraft file.

Usage: python scripts/build_prototype.py <spec.json>
spec: {"file","id","name","title","scale","flows":[{"id","name","page_startswith","flow"}], "attach":["02","20"]}
Reads the .figcraft zip directly for flows/interactions and renders screens with figcraft-cli.
"""
import json, re, subprocess, sys, tempfile, zipfile, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

CLI = 'C:/Program Files/FigCraft/figcraft-cli.exe'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-') or 'screen'

def main(spec_path):
    spec = json.load(open(spec_path, encoding='utf8'))
    doc = json.loads(zipfile.ZipFile(spec['file']).read('document.json'))
    N = doc['nodes']
    page_of = {}
    def top(nid):
        n = N[str(nid)]
        while N[str(n['parent'])]['type'] != 'page': n = N[str(n['parent'])]
        return n['id']
    nav = {}
    for v in N.values():
        for i in v.get('interactions', []):
            for a in i['actions']:
                if a['type'] == 'navigate' and a.get('dest') is not None and i['trigger']['type'] in ('onClick', 'afterDelay'):
                    try: nav.setdefault(top(v['id']), set()).add(a['dest'])
                    except KeyError: pass
    flows, used = [], []
    for fs in spec['flows']:
        pg = next(N[str(p)] for p in doc['pages'] if N[str(p)]['name'].startswith(fs['page_startswith']))
        fl = next(f for f in pg['flows'] if f['name'].startswith(fs['flow']))
        seen, q = [fl['start']], [fl['start']]
        while q:
            for y in sorted(nav.get(q.pop(), ())):
                if y not in seen and N.get(str(y), {}).get('type') == 'frame': seen.append(y); q.append(y)
        flows.append({'id': fs['id'], 'name': fs['name'], 'start': fl['start'], 'ids': seen})
        used += [s for s in seen if s not in used]
    sid = {f: f"{slug(N[str(f)]['name'])}-{f}" for f in used}
    out = os.path.join(ROOT, 'public', 'prototypes', spec['name']); os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp()
    def render(f):
        png = os.path.join(tmp, f'{f}.png')
        r = subprocess.run([CLI, 'export', spec['file'], '--node', str(f), '--format', 'png', '--scale', str(spec.get('scale', 1.5)), '-o', png], capture_output=True, text=True)
        if not os.path.exists(png): raise RuntimeError(f'export failed {f}: {r.stderr[:200]}')
        Image.open(png).convert('RGB').save(os.path.join(out, sid[f] + '.webp'), quality=spec.get('quality', 78), method=6)
    with ThreadPoolExecutor(4) as ex: list(ex.map(render, used))
    def pos(nid):
        x = y = 0; n = N[str(nid)]
        while N[str(n['parent'])]['type'] != 'page':
            t = n.get('transform') or [1, 0, 0, 1, 0, 0]; x += t[4]; y += t[5]; n = N[str(n['parent'])]
        return x, y
    screens = {f: {'id': sid[f], 'name': re.sub(r'^\d+[a-z]?\s*[·.\-–—]?\s*', '', N[str(f)]['name']) or N[str(f)]['name'], 'src': f"prototypes/{spec['name']}/{sid[f]}.webp",
                   'w': N[str(f)]['width'], 'h': N[str(f)]['height'], 'hot': [], 'auto': None} for f in used}
    for v in N.values():
        for i in v.get('interactions', []):
            try: t = top(v['id'])
            except KeyError: continue
            if t not in screens: continue
            sc = screens[t]
            for a in i['actions']:
                if i['trigger']['type'] not in ('onClick', 'afterDelay'): continue
                if a['type'] == 'back': to = 'back'
                elif a['type'] == 'navigate' and a.get('dest') in screens: to = screens[a['dest']]['id']
                else: continue
                fx = i['transition'].get('type', 'instant') if i.get('transition') else 'instant'
                if i['trigger']['type'] == 'afterDelay': sc['auto'] = {'to': to, 'ms': i['trigger']['ms'], 'fx': fx}; continue
                src = N.get(str(v.get('source')), {}) if v.get('source') else {}
                bw, bh = v.get('width') or src.get('width'), v.get('height') or src.get('height')
                if v['id'] != t and not (bw and bh): continue
                x, y = (0, 0) if v['id'] == t else pos(v['id'])
                w, h = (sc['w'], sc['h']) if v['id'] == t else (bw, bh)
                sc['hot'].append({'x': round(x / sc['w'], 4), 'y': round(y / sc['h'], 4), 'w': round(w / sc['w'], 4), 'h': round(h / sc['h'], 4), 'to': to, 'fx': fx, 'label': v.get('name') or (v.get('kind') or {}).get('props', {}).get('Label') or 'Button'})
    first = screens[used[0]]
    data = {'id': spec['id'], 'title': spec['title'], 'device': {'w': first['w'], 'h': first['h']},
            'flows': [{'id': f['id'], 'name': f['name'], 'start': sid[f['start']], 'screens': [sid[s] for s in f['ids']]} for f in flows],
            'screens': [{k: v for k, v in screens[f].items() if k not in ('w', 'h')} for f in used]}
    json.dump(data, open(os.path.join(ROOT, 'src', 'data', 'prototypes', spec['name'] + '.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
    print(spec['name'], 'screens', len(used), 'hotspots', sum(len(s['hot']) for s in screens.values()), 'flows', [(f['name'], len(f['ids'])) for f in flows])

if __name__ == '__main__': main(sys.argv[1])
