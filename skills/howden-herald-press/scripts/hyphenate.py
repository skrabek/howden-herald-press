"""Add the offline hyphenation table to a page that uses howden-herald-press.

    python -I hyphenate.py page.html            # print the JSON table
    python -I hyphenate.py page.html --inject   # write it into the page

Break points come from the TeX en-US patterns through Pyphen (pip install pyphen==0.17.2),
with at least 2 letters before a break and 3 after, as newspapers broke words (re-tired,
Ave-nue). Only words of 6+ letters inside .hh-article are included. The table is
stored in <script type="application/json" id="hh-hyphens"> and used only by browsers that
cannot hyphenate natively.
"""
import argparse
import html
import json
import re
from pathlib import Path

import pyphen

BLOCK = re.compile(r'<script type="application/json" id="hh-hyphens">.*?</script>\n?', re.S)


def article_text(markup):
    parts = re.findall(r'<article[^>]*class="[^"]*hh-article[^"]*"[^>]*>(.*?)</article>', markup, re.S)
    if not parts:
        raise SystemExit("No <article class=\"hh-article\"> found")
    return html.unescape(re.sub(r"<[^>]+>", " ", " ".join(parts)))


def table(text):
    dic = pyphen.Pyphen(lang="en_US", left=2, right=3)
    out = {}
    for word in sorted(set(re.findall(r"[A-Za-z]{6,}", text))):
        broken = dic.inserted(word, hyphen="\u00ad")
        if "\u00ad" in broken:
            out[word] = broken
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("page", type=Path)
    ap.add_argument("--inject", action="store_true")
    args = ap.parse_args()
    markup = args.page.read_text(encoding="utf-8")
    data = json.dumps(table(article_text(markup)), ensure_ascii=True)
    if not args.inject:
        print(data)
        return
    block = f'<script type="application/json" id="hh-hyphens">{data}</script>\n'
    markup = BLOCK.sub("", markup)
    if markup.count("</body>") != 1:
        raise SystemExit("Expected one </body>")
    markup = markup.replace("</body>", block + "</body>", 1)
    args.page.write_text(markup, encoding="utf-8", newline="\n")
    print(f"{args.page}: {len(json.loads(data))} words")


if __name__ == "__main__":
    main()
