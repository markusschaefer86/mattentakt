#!/usr/bin/env python3
"""Baut die Einzeldatei-Version (dist/matten-takt.html).

Alles (CSS, JavaScript, Logo) wird in eine HTML-Datei eingebettet, damit sie
sich direkt weitergeben oder ohne Webserver öffnen lässt.
"""
from pathlib import Path
import base64

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "styles.css").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
logo_b64 = base64.b64encode((root / "assets" / "logo.png").read_bytes()).decode("ascii")
logo_uri = "data:image/png;base64," + logo_b64
app_logo_b64 = base64.b64encode((root / "assets" / "app-logo.png").read_bytes()).decode("ascii")
app_logo_uri = "data:image/png;base64," + app_logo_b64

replacements = {
    '<link rel="manifest" href="./manifest.webmanifest" />': "",
    '<link rel="icon" type="image/png" href="./icons/icon-192.png" />': "",
    '<link rel="apple-touch-icon" href="./icons/icon-180.png" />': "",
    '<link rel="stylesheet" href="./styles.css" />': "<style>\n" + css + "\n</style>",
    '<script src="./app.js"></script>': "<script>\n" + js + "\n</script>",
    'src="./assets/app-logo.png"': 'src="' + app_logo_uri + '"',
    "const APP_LOGO = './assets/app-logo.png';": "const APP_LOGO = '" + app_logo_uri + "';",
    "const DEFAULT_LOGO = './assets/logo.png';": "const DEFAULT_LOGO = '" + logo_uri + "';",
}

for old, new in replacements.items():
    if old not in html:
        raise SystemExit(f"Muster nicht gefunden: {old[:60]}")
    html = html.replace(old, new)

banner = (
    "<!-- MattenTakt - Ringer-Timer (Einzeldatei-Version)\n"
    "     Diese Datei funktioniert offline in jedem modernen Browser.\n"
    "     Fuer die Installation als App: gehostete Fassung (dist/matten-takt-website.zip) verwenden. -->"
)
html = html.replace("<!doctype html>", "<!doctype html>\n" + banner, 1)

out_dir = root / "dist"
out_dir.mkdir(exist_ok=True)
out = out_dir / "matten-takt.html"
out.write_text(html, encoding="utf-8")

size_kb = out.stat().st_size / 1024
print(f"Geschrieben: {out} ({size_kb:.0f} KB)")
