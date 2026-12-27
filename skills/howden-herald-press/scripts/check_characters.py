"""Report characters on a howden-herald-press page that the fonts do not cover.

    python -I check_characters.py page.html

Headline and crosshead text (.hh-headline, .hh-crosshead) is checked against Howden Herald
Headline; everything else inside .hh-article and the .hh-controls labels against
Howden Herald Serif. Exits 1 if anything would fall back to another font. Needs fontTools.
"""
import argparse
import html
import re
import sys
from pathlib import Path

from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parents[1] / "assets/fonts"


def cmap(stem):
    with TTFont(FONTS / f"{stem}.ttf") as font:
        return set(font.getBestCmap())


def text_of(fragment):
    return html.unescape(re.sub(r"<[^>]+>", "", fragment))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("page", type=Path)
    args = ap.parse_args()
    markup = args.page.read_text(encoding="utf-8")
    articles = " ".join(re.findall(r'<article[^>]*hh-article[^>]*>(.*?)</article>', markup, re.S))
    display_parts = re.findall(r'<(\w+)[^>]*class="[^"]*hh-(?:headline|crosshead)[^"]*"[^>]*>(.*?)</\1>', articles, re.S)
    display = "".join(text_of(part) for _, part in display_parts)
    body = text_of(re.sub(r'<(\w+)[^>]*class="[^"]*hh-(?:headline|crosshead)[^"]*"[^>]*>.*?</\1>', " ", articles, flags=re.S))
    body += " ".join(text_of(x) for x in re.findall(r'<div class="hh-controls">(.*?)</div>', markup, re.S))
    problems = []
    for label, text, stem in (("body", body, "HowdenHeraldSerif-Regular"), ("headline", display, "HowdenHeraldHeadline-Light")):
        have = cmap(stem)
        missing = sorted({c for c in text if not c.isspace() and ord(c) not in have})
        if missing:
            problems.append(f"{label} ({stem}) lacks: {' '.join(missing)}")
    print("\n".join(problems) or "All characters are covered.")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
