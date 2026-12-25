"""Writes light copies of every project image: uploads/w1600/<stem>.webp (viewer) and uploads/w480/<stem>.webp (thumbnails).
Originals stay untouched; the site falls back to them when a copy does not exist. Run: python scripts/make_variants.py"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
SIZES = {'w1600': (1600, 80), 'w480': (480, 74)}

def make(rel):
    src = os.path.join(ROOT, 'public', rel)
    stem = os.path.splitext(os.path.basename(rel))[0]
    folder = os.path.dirname(rel)
    done = []
    try:
        with Image.open(src) as im:
            im.load()
            for name, (width, quality) in SIZES.items():
                out_dir = os.path.join(ROOT, 'public', folder, name)
                os.makedirs(out_dir, exist_ok=True)
                out = os.path.join(out_dir, stem + '.webp')
                if os.path.exists(out): continue
                img = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
                if img.width > width: img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
                img.save(out, 'WEBP', quality=quality, method=5)
                done.append(name)
    except Exception as e:
        return f'FAIL {rel}: {e}'
    return None

if __name__ == '__main__':
    data = json.load(open(os.path.join(ROOT, 'src/data/published.json'), encoding='utf8'))
    paths = set()
    for lang in data.values():
        if not isinstance(lang, dict): continue
        for p in lang.get('projects', []):
            for k in [p.get('image')] + list(p.get('screens') or []):
                if isinstance(k, str) and k.startswith('asset:uploads/') and os.path.exists(os.path.join(ROOT, 'public', k[6:])):
                    paths.add(k[6:])
    print(len(paths), 'images')
    with ProcessPoolExecutor(max_workers=4) as ex:
        fails = [r for r in ex.map(make, sorted(paths), chunksize=8) if r]
    print('failed:', len(fails)); print('\n'.join(fails[:10]))
