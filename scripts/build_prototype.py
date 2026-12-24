"""Build an interactive prototype (screen images + tap targets) from a FigCraft file.

Usage: python scripts/build_prototype.py <spec.json>

spec = {
  "file": ".figcraft path", "id": "03", "name": "bfare", "title": "Bfare", "scale": 2,
  "flows":    [{"id","name","group","page_startswith","flow"}],      # hand-linked FigCraft prototype flows
  "journeys": [{"id","name","group","page_startswith","prefix","states": true|false}]  # auto-built journeys
}

Hand-linked flows follow the file's own prototype links. Journeys are built from frame naming:
"<App> / <Journey> / <Screen> / <State>" (states: true) or one frame per step (states: false).
Frames are ordered by position (row, then column); each step's main button goes to the next step,
the header back arrow goes back, and the other states of a screen become selectable scenarios.
Reads the .figcraft zip directly and renders screens with figcraft-cli.
"""
import json, re, subprocess, sys, tempfile, zipfile, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

CLI = 'C:/Program Files/FigCraft/figcraft-cli.exe'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDENT = [1, 0, 0, 1, 0, 0]


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-') or 'screen'


def main(spec_path):
    spec = json.load(open(spec_path, encoding='utf8'))
    doc = json.loads(zipfile.ZipFile(spec['file']).read('document.json'))
    N = doc['nodes']

    def node(i): return N[str(i)]
    def kind(n): return n.get('type') or (n.get('kind') or {}).get('type')
    def page_by_prefix(pre): return next(node(p) for p in doc['pages'] if node(p)['name'].startswith(pre))
    def frame_xy(f):
        t = node(f).get('transform') or IDENT
        return (round(t[5]), round(t[4]))

    cache_top = {}
    def top(nid):
        if nid in cache_top: return cache_top[nid]
        n = node(nid)
        while node(n['parent'])['type'] != 'page': n = node(n['parent'])
        cache_top[nid] = n['id']; return n['id']

    def pos(nid):
        x = y = 0; n = node(nid)
        while node(n['parent'])['type'] != 'page':
            t = n.get('transform') or IDENT; x += t[4]; y += t[5]; n = node(n['parent'])
        return x, y

    def dims(n):
        src = node(n['source']) if n.get('source') and str(n['source']) in N else {}
        return (n.get('width') or src.get('width') or 0), (n.get('height') or src.get('height') or 0)

    # ---- hand-linked flows (follow the file's prototype links)
    nav = {}
    for v in N.values():
        for i in v.get('interactions', []):
            for a in i['actions']:
                if a['type'] == 'navigate' and a.get('dest') is not None and i['trigger']['type'] in ('onClick', 'afterDelay'):
                    try: nav.setdefault(top(v['id']), set()).add(a['dest'])
                    except KeyError: pass
    flows, linked, used = [], [], []
    for fs in spec.get('flows', []):
        pg = page_by_prefix(fs['page_startswith'])
        fl = next(f for f in pg['flows'] if f['name'].startswith(fs['flow']))
        seen, q = [fl['start']], [fl['start']]
        while q:
            for y in sorted(nav.get(q.pop(), ())):
                if y not in seen and str(y) in N and node(y).get('type') == 'frame': seen.append(y); q.append(y)
        flows.append({'id': fs['id'], 'name': fs['name'], 'group': fs.get('group', ''), 'kind': 'linked', 'start': fl['start'], 'ids': seen})
        for s in seen:
            if s not in used: used.append(s); linked.append(s)

    # ---- auto journeys (built from frame naming and order)
    journeys = []
    extra = {}  # main frame id -> {'variants': [(frame id, label)], 'name': screen name}
    for js in spec.get('journeys', []):
        pg = page_by_prefix(js['page_startswith'])
        frames = [c for c in pg['children'] if node(c).get('type') == 'frame' and node(c)['name'].startswith(js.get('prefix', ''))]
        frames.sort(key=frame_xy)
        steps = []  # (main id, [(variant id, label)], name)
        if js.get('states'):
            groups = {}
            for f in frames:
                parts = node(f)['name'].split(' / ')
                key = ' / '.join(parts[:3]); state = parts[3] if len(parts) > 3 else 'Default'
                if key not in groups: groups[key] = []; steps.append((key, groups[key], parts[2] if len(parts) > 2 else parts[-1]))
                groups[key].append((f, state))
            steps = [(next((f for f, st in g if st == 'Default'), g[0][0]), [x for x in g], nm) for _, g, nm in steps]
        else:
            steps = [(f, [(f, 'Default')], re.sub(r'^\d+[a-z]?\s*[\u00b7.\-\u2013\u2014]?\s*', '', node(f)['name']) or node(f)['name']) for f in frames]
        if not steps: print('WARN: empty journey', js['name']); continue
        for main_id, group, nm in steps:
            extra[main_id] = {'variants': group, 'name': nm}
            for f, _ in group:
                if f not in used: used.append(f)
        journeys.append({'id': js['id'], 'name': js['name'], 'group': js.get('group', ''), 'kind': 'journey', 'steps': [s[0] for s in steps]})

    sid = {}
    for f in used:
        base = extra[f]['name'] if f in extra else node(f)['name']
        sid[f] = f"{slug(base)}-{f}"
    out = os.path.join(ROOT, 'public', 'prototypes', spec['name']); os.makedirs(out, exist_ok=True)
    for old in os.listdir(out): os.remove(os.path.join(out, old))
    tmp = tempfile.mkdtemp()
    jscale = spec.get('journey_scale', 1.25)

    def render(f):
        png = os.path.join(tmp, f'{f}.png')
        sc = spec.get('scale', 1.5) if f in linked else jscale
        r = subprocess.run([CLI, 'export', spec['file'], '--node', str(f), '--format', 'png', '--scale', str(sc), '-o', png], capture_output=True, text=True)
        if not os.path.exists(png): raise RuntimeError(f'export failed {f}: {r.stderr[:200]}')
        Image.open(png).convert('RGB').save(os.path.join(out, sid[f] + '.webp'), quality=spec.get('quality', 76) if f in linked else spec.get('journey_quality', 68), method=6)
    with ThreadPoolExecutor(4) as ex: list(ex.map(render, used))

    screens = {}
    for f in used:
        n = node(f)
        name = extra[f]['name'] if f in extra else re.sub(r'^\d+[a-z]?\s*[\u00b7.\-\u2013\u2014]?\s*', '', n['name']) or n['name']
        sc = {'id': sid[f], 'name': name, 'src': f"prototypes/{spec['name']}/{sid[f]}.webp", 'w': n['width'], 'h': n['height'], 'hot': [], 'auto': None}
        if f in extra and len(extra[f]['variants']) > 1:
            sc['variants'] = [{'label': lab, 'src': f"prototypes/{spec['name']}/{sid[v]}.webp"} for v, lab in extra[f]['variants']]
        screens[f] = sc

    # linked hotspots from the file's own interactions
    for v in N.values():
        for i in v.get('interactions', []):
            try: t = top(v['id'])
            except KeyError: continue
            if t not in screens or t not in linked: continue
            sc = screens[t]
            for a in i['actions']:
                if i['trigger']['type'] not in ('onClick', 'afterDelay'): continue
                if a['type'] == 'back': to = 'back'
                elif a['type'] == 'navigate' and a.get('dest') in screens: to = screens[a['dest']]['id']
                else: continue
                fx = i['transition'].get('type', 'instant') if i.get('transition') else 'instant'
                if i['trigger']['type'] == 'afterDelay': sc['auto'] = {'to': to, 'ms': i['trigger']['ms'], 'fx': fx}; continue
                bw, bh = dims(v)
                if v['id'] != t and not (bw and bh): continue
                x, y = (0, 0) if v['id'] == t else pos(v['id'])
                w, h = (sc['w'], sc['h']) if v['id'] == t else (bw, bh)
                label = v.get('name') or (v.get('kind') or {}).get('props', {}).get('Label') or 'Button'
                sc['hot'].append({'x': round(x / sc['w'], 4), 'y': round(y / sc['h'], 4), 'w': round(w / sc['w'], 4), 'h': round(h / sc['h'], 4), 'to': to, 'fx': i['transition'].get('type', 'instant') if i.get('transition') else 'instant', 'label': label})

    # journey hotspots: main button -> next step, back arrow -> back
    def descendants(nid):
        stack = list(node(nid).get('children', []))
        while stack:
            c = stack.pop()
            if str(c) not in N: continue
            yield node(c)
            stack.extend(node(c).get('children', []))

    def add_hot(sc, n, to, label):
        bw, bh = dims(n)
        x, y = pos(n['id'])
        sc['hot'].append({'x': round(x / sc['w'], 4), 'y': round(y / sc['h'], 4), 'w': round(bw / sc['w'], 4), 'h': round(bh / sc['h'], 4), 'to': to, 'fx': 'push', 'label': label})

    for jr in journeys:
        steps = jr['steps']
        for idx, f in enumerate(steps):
            sc = screens[f]
            if sc['hot'] and f in linked: continue
            nxt = sid[steps[idx + 1]] if idx + 1 < len(steps) else None
            cta, back = None, None
            for n in descendants(f):
                nm = n.get('name') or ''
                w, h = dims(n)
                if nxt and re.match(r'(?i)^button', nm) and kind(n) in ('instance', 'frame') and w >= 140 and h >= 36:
                    if cta is None or pos(n['id'])[1] > pos(cta['id'])[1]: cta = n
                if idx > 0 and re.search(r'(?i)back', nm) and 0 < w <= 64 and pos(n['id'])[1] < 140 and back is None: back = n
            if cta is not None and not any(h['label'] == 'Next' for h in sc['hot']): add_hot(sc, cta, nxt, 'Next')
            if back is not None: add_hot(sc, back, 'back', 'Back')

    # named links: a layer called "Link: Screen" (or "Link: Journey > Screen") taps through to that screen
    by_name, by_pair = {}, {}
    for jr in journeys:
        for f in jr['steps']:
            nm = extra[f]['name']
            by_name.setdefault((jr['name'], nm), sid[f]); by_name.setdefault(nm, sid[f]); by_pair[(jr['name'], nm)] = sid[f]
    jr_of = {f: jr['name'] for jr in journeys for f in jr['steps']}
    missing = set()
    for f in list(screens):
        if f not in jr_of: continue
        sc = screens[f]
        for n in descendants(f):
            nm = n.get('name') or ''
            am = re.match(r'^Auto: (.+?) @(\d+)$', nm)
            if am:
                to = by_name.get((jr_of[f], am.group(1))) or by_name.get(am.group(1))
                if to: sc['auto'] = {'to': to, 'ms': int(am.group(2)), 'fx': 'dissolve'}
                else: missing.add(am.group(1))
                continue
            if not nm.startswith('Link: '): continue
            target = nm[6:].strip()
            if target == '<back>':
                bw, bh = dims(n)
                if bw and bh: add_hot(sc, n, 'back', 'Close')
                continue
            if ' > ' in target:
                jn, sn = [x.strip() for x in target.split(' > ', 1)]; to = by_pair.get((jn, sn))
            else:
                to = by_name.get((jr_of[f], target)) or by_name.get(target)
            if not to: missing.add(target); continue
            bw, bh = dims(n)
            if not (bw and bh): continue
            label = target.split(' > ')[-1]
            if not any(h['to'] == to and abs(h['x'] - round(pos(n['id'])[0] / sc['w'], 4)) < 0.01 and abs(h['y'] - round(pos(n['id'])[1] / sc['h'], 4)) < 0.01 for h in sc['hot']):
                add_hot(sc, n, to, label)
    if missing: print('WARN missing link targets:', sorted(missing))

    first = screens[used[0]]
    all_flows = []
    for fl in flows:
        all_flows.append({'id': fl['id'], 'name': fl['name'], 'group': fl['group'], 'kind': 'linked', 'start': sid[fl['start']], 'screens': [sid[s] for s in fl['ids']]})
    for jr in journeys:
        all_flows.append({'id': jr['id'], 'name': jr['name'], 'group': jr['group'], 'kind': 'journey', 'start': sid[jr['steps'][0]], 'screens': [sid[s] for s in jr['steps']]})
    data = {'id': spec['id'], 'title': spec['title'], 'device': {'w': first['w'], 'h': first['h']}, 'flows': all_flows,
            'screens': [{k: v for k, v in screens[f].items() if k not in ('w', 'h') and v not in (None, [])} | {'hot': screens[f]['hot']} for f in used]}
    json.dump(data, open(os.path.join(ROOT, 'src', 'data', 'prototypes', spec['name'] + '.json'), 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    print(spec['name'], 'frames', len(used), 'screens', len(screens), 'hotspots', sum(len(s['hot']) for s in screens.values()),
          'flows', [(f['name'], len(f['screens'])) for f in all_flows])


if __name__ == '__main__':
    main(sys.argv[1])
