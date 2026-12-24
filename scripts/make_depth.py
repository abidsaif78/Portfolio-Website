"""Build a depth map for each hero image: python scripts/make_depth.py public/uploads/<name>.webp ...
Writes public/depth/<name>.png and updates src/data/depthMaps.json (the list Hero.jsx checks)."""
import json, os, sys
import numpy as np
import torch
from PIL import Image, ImageFilter
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

REPO = 'depth-anything/Depth-Anything-V2-Small-hf'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proc = AutoImageProcessor.from_pretrained(REPO, local_files_only=True)
model = AutoModelForDepthEstimation.from_pretrained(REPO, local_files_only=True).eval()
manifest_path = os.path.join(root, 'src', 'data', 'depthMaps.json')
done = set(json.load(open(manifest_path))) if os.path.exists(manifest_path) else set()

for path in sys.argv[1:]:
    img = Image.open(path).convert('RGB')
    with torch.no_grad():
        out = model(**proc(images=img, return_tensors='pt')).predicted_depth
    d = torch.nn.functional.interpolate(out[None], size=img.size[::-1], mode='bicubic')[0, 0].numpy()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99)
    d = np.clip((d - lo) / (hi - lo), 0, 1)
    # The shader reads 0..0.6 around a 0.3 midpoint; keep the map in a narrow band (0.1-0.42) and blur it heavily so edges never tear or stretch.
    m = Image.fromarray(((0.1 + d * 0.32) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(14))
    stem = os.path.splitext(os.path.basename(path))[0]
    m.save(os.path.join(root, 'public', 'depth', stem + '.png'))
    done.add(stem)
    print('depth', stem, img.size)
json.dump(sorted(done), open(manifest_path, 'w'), indent=2)
