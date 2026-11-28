#!/usr/bin/env python3
"""Convert raster images to WebP and update references across the repo."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCAN_DIRS = [ROOT / "sites", ROOT / "portfolio" / "images", ROOT / "portfolio" / "images" / "thumbs", ROOT / "portfolio" / "images" / "gallery"]
TEXT_EXTS = {".html", ".htm", ".css", ".js", ".json", ".xml", ".md", ".php", ".svg"}
RASTER_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".tif", ".tiff"}
SKIP_PARTS = {"node_modules", "__pycache__", ".git"}


def should_skip(path: Path) -> bool:
    return any(p in SKIP_PARTS for p in path.parts)


def convert_image(src: Path) -> tuple[Path, int, int]:
    from PIL import Image

    dst = src.with_suffix(".webp")
    im = Image.open(src)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)

    if has_alpha:
        im = im.convert("RGBA")
        im.save(dst, "WEBP", lossless=True, method=6)
    else:
        im = im.convert("RGB")
        w, h = im.size
        # Visually lossless for photos; cap very large images to save space without visible loss at normal view
        max_w = 1920 if max(w, h) > 2200 else None
        if max_w and w > max_w:
            im = im.resize((max_w, max(1, int(h * max_w / w))), Image.Resampling.LANCZOS)
        im.save(dst, "WEBP", quality=92, method=6)

    return dst, src.stat().st_size, dst.stat().st_size


def collect_rasters() -> list[Path]:
    files: list[Path] = []
    seen: set[Path] = set()
    for base in SCAN_DIRS:
        if not base.exists():
            continue
        for p in base.rglob("*"):
            if not p.is_file() or should_skip(p):
                continue
            if p.suffix.lower() in RASTER_EXTS:
                rp = p.resolve()
                if rp not in seen:
                    seen.add(rp)
                    files.append(p)
    return sorted(files)


def collect_text_files() -> list[Path]:
    files: list[Path] = []
    for p in ROOT.rglob("*"):
        if not p.is_file() or should_skip(p):
            continue
        if p.suffix.lower() in TEXT_EXTS and p.name != "convert_webp.py":
            files.append(p)
    return files


def replacements_for(src: Path) -> list[tuple[str, str]]:
    rel = src.relative_to(ROOT).as_posix()
    old_name = src.name
    new_name = src.with_suffix(".webp").name
    old_stem = src.stem
    pairs: list[tuple[str, str]] = [
        (old_name, new_name),
        (old_name.lower(), new_name.lower()),
        (rel, rel.rsplit(".", 1)[0] + ".webp"),
        (rel.replace("/", "\\"), rel.rsplit(".", 1)[0] + ".webp"),
    ]
    # basename-only fallback when unique enough
    pairs.append((old_stem + src.suffix.lower(), old_stem + ".webp"))
    if src.suffix.lower() != src.suffix:
        pairs.append((old_stem + src.suffix, old_stem + ".webp"))
    out: list[tuple[str, str]] = []
    seen = set()
    for a, b in pairs:
        if a != b and a not in seen:
            seen.add(a)
            out.append((a, b))
    return out


def main() -> None:
    rasters = collect_rasters()
    print(f"Found {len(rasters)} raster images")

    converted: list[Path] = []
    saved = 0
    for src in rasters:
        dst = src.with_suffix(".webp")
        if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            # still ensure we remove duplicate raster if webp already newer
            converted.append(src)
            continue
        try:
            dst, old_sz, new_sz = convert_image(src)
            saved += old_sz - new_sz
            converted.append(src)
            print(f"  {src.relative_to(ROOT)}  {old_sz//1024}KB -> {new_sz//1024}KB")
        except Exception as e:
            print(f"  SKIP {src}: {e}")

    # Build global replacement map (longest first to avoid partial replacements)
    rep_map: dict[str, str] = {}
    for src in converted:
        for old, new in replacements_for(src):
            if len(old) >= 4:
                rep_map[old] = new
    items = sorted(rep_map.items(), key=lambda x: len(x[0]), reverse=True)

    text_files = collect_text_files()
    changed_files = 0
    for tf in text_files:
        try:
            text = tf.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            try:
                text = tf.read_text(encoding="utf-8-sig")
            except Exception:
                continue
        orig = text
        for old, new in items:
            if old in text:
                text = text.replace(old, new)
        if text != orig:
            tf.write_text(text, encoding="utf-8", newline="\n")
            changed_files += 1

    removed = 0
    for src in converted:
        webp = src.with_suffix(".webp")
        if webp.exists():
            try:
                src.unlink()
                removed += 1
            except OSError:
                pass

    print(f"Converted/linked: {len(converted)}")
    print(f"Updated text files: {changed_files}")
    print(f"Removed originals: {removed}")
    print(f"Saved approx: {saved // 1024 // 1024} MB")


if __name__ == "__main__":
    main()
