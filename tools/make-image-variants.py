#!/usr/bin/env python3
"""Regenerate responsive WebP variants used by the portfolio shell.

Run after adding or replacing images in:
  portfolio/images/thumbs/*.webp  -> thumbs/400, thumbs/800
  portfolio/images/gallery/*.webp -> gallery/480

Usage: python3 tools/make-image-variants.py
"""
from PIL import Image
import glob
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOBS = [
    ("portfolio/images/thumbs/*.webp", "portfolio/images/thumbs/400", 400, 78),
    ("portfolio/images/thumbs/*.webp", "portfolio/images/thumbs/800", 800, 72),
    ("portfolio/images/gallery/*.webp", "portfolio/images/gallery/480", 480, 75),
]

for pattern, outdir, target, quality in JOBS:
    out = os.path.join(ROOT, outdir)
    os.makedirs(out, exist_ok=True)
    files = sorted(glob.glob(os.path.join(ROOT, pattern)))
    for src in files:
        im = Image.open(src).convert("RGB")
        w, h = im.size
        if w > target:
            im = im.resize((target, max(1, round(h * target / w))), Image.LANCZOS)
        im.save(
            os.path.join(out, os.path.basename(src)),
            "WEBP",
            quality=quality,
            method=6,
            optimize=True,
        )
    print(f"{outdir}: {len(files)} files")
