"""Check that a page has exactly the words you were given, in the same order.

    python compare_words.py given.txt page.html

Reads the text inside .hh-article. Line breaks and spacing do not count; every letter and mark does.
Uses only Python's standard library. Exits 1 at the first difference.
"""
import argparse
import html
import re
import sys
from pathlib import Path


def words(text):
    return text.replace("\u00ad", "").replace("\u00a0", " ").split()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("given", type=Path)
    ap.add_argument("page", type=Path)
    args = ap.parse_args()
    given = words(args.given.read_text(encoding="utf-8-sig"))
    markup = args.page.read_text(encoding="utf-8")
    parts = re.findall(r'<article[^>]*class="[^"]*hh-article[^"]*"[^>]*>(.*?)</article>', markup, re.S)
    # Marks sit inside words and between them, so an inline tag is not a space.
    text = re.sub(r"</?(?:span|em|cite|a|i|b)\b[^>]*>", "", " ".join(parts))
    page = words(html.unescape(re.sub(r"<[^>]+>", " ", text)))
    for i in range(max(len(given), len(page))):
        a, b = given[i:i + 1], page[i:i + 1]
        if a != b:
            print(f"Word {i + 1} differs. Given: {' '.join(given[max(0, i - 3):i + 4]) or '(end)'}")
            print(f"{'':{len(str(i + 1))}}              Page:  {' '.join(page[max(0, i - 3):i + 4]) or '(end)'}")
            sys.exit(1)
    print(f"The same {len(given)} words.")


if __name__ == "__main__":
    main()
