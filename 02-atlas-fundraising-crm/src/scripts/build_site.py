"""Build the CRM page from source.

Usage (from the `src` folder):
    python3 scripts/build_site.py

Reads:   scripts/template.html, scripts/leaflet.css, site/data.json, site/districts.json, site/places.json
Writes:  site/atlas.html                       -> the page published as the artifact (loads the JSON files beside it)
         ../UK-Masjid-Fundraising-Atlas.html   -> standalone offline copy with all data inlined (needs ../img)
"""
import os
import shutil
import sys

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_ROOT = os.path.dirname(SRC)


def read(*p):
    with open(os.path.join(SRC, *p), encoding="utf-8") as f:
        return f.read()


def main():
    page = read("scripts", "template.html")
    if "/*LEAFLET_CSS*/" not in page:
        sys.exit("template.html is missing the /*LEAFLET_CSS*/ marker")
    page = page.replace("/*LEAFLET_CSS*/", read("scripts", "leaflet.css"))
    marker = "<script>\nconst TYPES"
    if page.count(marker) != 1:
        sys.exit("template.html must contain exactly one '<script>\\nconst TYPES' block")
    with open(os.path.join(SRC, "site", "atlas.html"), "w", encoding="utf-8") as f:
        f.write(page)

    safe = lambda s: s.replace("</", "<\\/")
    data, geo, places = (safe(read("site", n)) for n in ("data.json", "districts.json", "places.json"))
    inline = f"<script>window.__DATA__={data};window.__GEO__={geo};window.__PLACES__={places};</script>\n{marker}"
    standalone = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
                  '<meta name="viewport" content="width=device-width,initial-scale=1"></head><body>\n'
                  + page.replace(marker, inline, 1) + "\n</body></html>")
    with open(os.path.join(OUT_ROOT, "UK-Masjid-Fundraising-Atlas.html"), "w", encoding="utf-8") as f:
        f.write(standalone)
    shutil.copytree(os.path.join(SRC, "site", "img"), os.path.join(OUT_ROOT, "img"), dirs_exist_ok=True)
    print("Built site/atlas.html and ../UK-Masjid-Fundraising-Atlas.html")


if __name__ == "__main__":
    main()
