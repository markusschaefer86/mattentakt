#!/usr/bin/env python3
"""Packt die gehostete Fassung als ZIP (fuer Netlify Drop o. ae.).

Erzeugt dist/matten-takt-website.zip mit allen Dateien im Wurzelverzeichnis.
"""
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
dist.mkdir(exist_ok=True)
out = dist / "matten-takt-website.zip"

site_files = ["index.html", "styles.css", "app.js", "manifest.webmanifest", "sw.js"]
asset_files = sorted(
    p for p in [*(root / "assets").rglob("*"), *(root / "icons").rglob("*")] if p.is_file()
)

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
    for name in site_files:
        archive.write(root / name, name)
    for path in asset_files:
        archive.write(path, path.relative_to(root).as_posix())

print(f"Geschrieben: {out} ({out.stat().st_size / 1024:.0f} KB)")
