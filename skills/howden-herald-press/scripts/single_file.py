"""Put the fonts, styles and scripts inside a Howden Herald Press page, so it works as one file.

    python single_file.py page.html page-single.html

Uses only Python's standard library. Files on the web are left as links.
"""
import argparse
import base64
import re
from pathlib import Path

TYPES = {".woff2": "font/woff2", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml"}


def local(base, ref):
    return None if re.match(r"[a-z]+:|//|#", ref, re.I) else (base / ref.split("?")[0]).resolve()


def styles(path):
    text = path.read_text(encoding="utf-8")
    # WOFF2 alone is enough for every current browser and keeps the page small.
    text = re.sub(r',\s*url\("[^"]+\.ttf"\)\s*format\("truetype"\)', "", text)

    def data(match):
        target = local(path.parent, match[1])
        if target is None or target.suffix not in TYPES:
            return match[0]
        return f'url("data:{TYPES[target.suffix]};base64,{base64.b64encode(target.read_bytes()).decode()}")'
    return re.sub(r'url\("([^"]+)"\)', data, text)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("page", type=Path)
    ap.add_argument("out", type=Path)
    args = ap.parse_args()
    base = args.page.resolve().parent
    markup = args.page.read_text(encoding="utf-8")

    def link(match):
        target = local(base, match[1])
        return match[0] if target is None else f"<style>\n{styles(target)}</style>"

    def script(match):
        target = local(base, match[1])
        if target is None:
            return match[0]
        code = target.read_text(encoding="utf-8").replace("</script", "<\\/script")
        return f"<script>\n{code}</script>"

    markup = re.sub(r'<link rel="stylesheet" href="([^"]+)">', link, markup)
    markup = re.sub(r'<script src="([^"]+)"></script>', script, markup)
    args.out.write_text(markup, encoding="utf-8", newline="\n")
    print(f"{args.out}: {args.out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
