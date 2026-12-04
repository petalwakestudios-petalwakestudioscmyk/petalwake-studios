#!/usr/bin/env python3
import csv
import hashlib
import json
import random
import re
import sys
import time
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path.cwd()
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
PYTHONPATH = Path(".venv/lib/python3.12/site-packages")
if PYTHONPATH.exists():
    sys.path.insert(0, str(PYTHONPATH.resolve()))

from playwright.sync_api import sync_playwright
import tools.jbs_lookup as jbs


DIST = Path("dist")
MANIFEST = Path("scripture-manifest.csv")
TRUTH = Path("jbs-truth.json")
REPORT = Path("diagnose-report.md")
SEARCH_URL = "https://www.bible.or.jp/read/vers_search.html"


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def normalize(text):
    return re.sub(r"\s+", "", text)


def strip_tags(text):
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = re.sub(r"<[^>]+>", "", text)
    return text.replace("&nbsp;", " ").strip()


def parse_citation(cite):
    text = re.sub(r"<[^>]+>", "", cite)
    text = text.replace("聖書協会共同訳", "").replace("新共同訳", "")
    match = re.search(
        r"(創世記|出エジプト記|レビ記|民数記|申命記|ヨシュア記|士師記|ルツ記|サムエル記上|サムエル記下|列王記上|列王記下|歴代誌上|歴代誌下|エズラ記|ネヘミヤ記|エステル記|ヨブ記|詩編|箴言|イザヤ書|マタイによる福音書|マルコによる福音書|ルカによる福音書|ヨハネによる福音書|使徒言行録|ローマの信徒への手紙|コリントの信徒への手紙一|コリントの信徒への手紙二|ガラテヤの信徒への手紙|エフェソの信徒への手紙|フィリピの信徒への手紙|コロサイの信徒への手紙|テサロニケの信徒への手紙一|テサロニケの信徒への手紙二|テモテへの手紙一|テモテへの手紙二|テトスへの手紙|フィレモンへの手紙|ヘブライ人への手紙|ヤコブの手紙|ペトロの手紙一|ユダの手紙|ヨハネの黙示録)"
        r"\s*([0-9]+)(?:編|章)([0-9]+(?:[–-][0-9]+)?)節",
        text,
    )
    if not match:
        return None
    verses = match.group(3).replace("–", "-")
    return match.group(1), match.group(2), verses


def line_number(path, needle):
    text = path.read_text(encoding="utf-8")
    index = text.find(needle)
    if index < 0:
        return 1
    return text[:index].count("\n") + 1


def enumerate_blocks():
    blocks = []
    for path in sorted(DIST.rglob("*.html")):
        raw = path.read_text(encoding="utf-8")
        page_url = "/" + path.as_posix().removeprefix("dist/")
        page_url = page_url.replace("/index.html", "/")

        asides = re.findall(
            r"<aside[^>]*class=\"[^\"]*scripture-literary[^\"]*\"[^>]*>(.*?)</aside>",
            raw,
            re.S,
        )
        for aside in asides:
            text_match = re.search(
                r'<(?:p|span)[^>]*class="[^"]*scripture-literary__text[^"]*"[^>]*>(.*?)</(?:p|span)>',
                aside,
                re.S,
            )
            cite_match = re.search(
                r'<cite[^>]*class="[^"]*scripture-literary__cite[^"]*"[^>]*>(.*?)</cite>',
                aside,
                re.S,
            )
            if not text_match:
                continue
            cite = cite_match.group(1) if cite_match else ""
            parsed = parse_citation(cite)
            if not parsed:
                continue
            displayed = strip_tags(text_match.group(1))
            needle = text_match.group(1)
            blocks.append({
                "file": path.as_posix(),
                "line": line_number(path, needle),
                "page": page_url,
                "citation": parsed,
                "cite": cite,
                "displayed": displayed,
            })

        pullquotes = re.findall(
            r'<blockquote[^>]*class="[^"]*story-reading__pullquote[^"]*"[^>]*>(.*?)</blockquote>',
            raw,
            re.S,
        )
        for quote in pullquotes:
            text_match = re.search(
                r'<p[^>]*class="[^"]*story-reading__pullquote-text[^"]*"[^>]*>(.*?)</p>',
                quote,
                re.S,
            )
            cite_match = re.search(r"<cite[^>]*>(.*?)</cite>", quote, re.S)
            if not text_match or not cite_match:
                continue
            cite = cite_match.group(1)
            parsed = parse_citation(cite)
            if not parsed:
                continue
            displayed = strip_tags(text_match.group(1))
            needle = text_match.group(1)
            blocks.append({
                "file": path.as_posix(),
                "line": line_number(path, needle),
                "page": page_url,
                "citation": parsed,
                "cite": cite,
                "displayed": displayed,
            })
    return blocks


def citation_key(parsed):
    if not parsed:
        return None
    return "|".join(parsed)


def main():
    blocks = enumerate_blocks()
    unique = {}
    for block in blocks:
        key = citation_key(block["citation"])
        if key:
            unique.setdefault(key, block["citation"])

    if "--from-json" in sys.argv:
        truth = json.loads(TRUTH.read_text(encoding="utf-8"))
        missing = [key for key in unique if not truth.get(key)]
        truth_missing = len(missing)
    else:
        truth = {}
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=False,
                args=["--lang=ja-JP", "--disable-features=Translate,TranslateUI"],
            )
            context = browser.new_context(
                locale="ja-JP",
                extra_http_headers={"Accept-Language": "ja-JP,ja;q=0.9"},
            )
            page = context.new_page()
            keys = list(unique)
            for index, key in enumerate(keys):
                if index:
                    time.sleep(random.uniform(4.0, 6.0))
                book, chapter, verses = unique[key]
                try:
                    page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
                    if jbs.stop_reason(page):
                        truth[key] = ""
                        continue
                    form = jbs.find_form(page)
                    jbs.select_translation(form)
                    jbs.select_testament(form, book)
                    jbs.select_book(form, book)
                    range_value = jbs.split_range(verses)
                    jbs.set_chapter_and_verse(
                        form,
                        chapter,
                        None if range_value and range_value[0] != range_value[1] else verses,
                    )
                    result = jbs.submit_form(form, page)
                    if jbs.stop_reason(result):
                        result.close()
                        truth[key] = ""
                        continue
                    if not jbs.verify_translation(result):
                        result.close()
                        truth[key] = ""
                        continue
                    text = jbs.extract_needed_text(result, chapter, verses)
                    result.close()
                    truth[key] = text or ""
                except Exception:
                    truth[key] = ""
            browser.close()
        TRUTH.write_text(json.dumps(truth, ensure_ascii=False, indent=2), encoding="utf-8")

    rows = []
    truth_texts = {key: value for key, value in truth.items()}
    for block_index, block in enumerate(blocks, 1):
        key = citation_key(block["citation"])
        truth_text = truth_texts.get(key, "")
        displayed = block["displayed"]
        disp_norm = normalize(displayed)
        truth_norm = normalize(truth_text)
        if truth_norm and disp_norm == truth_norm:
            classification = "MATCH"
        else:
            wrong = [
                other_key
                for other_key, other_text in truth_texts.items()
                if other_key != key
                and other_text
                and disp_norm == normalize(other_text)
            ]
            if wrong:
                classification = "WRONG_VERSE"
            elif truth_norm and disp_norm and disp_norm in truth_norm:
                classification = "PARTIAL"
            else:
                classification = "MISMATCH"
        rows.append({
            "block": block_index,
            "file": block["file"],
            "line": block["line"],
            "page": block["page"],
            "citation": block["citation"],
            "class": classification,
            "displayed_hash": sha(displayed),
            "truth_hash": sha(truth_text),
            "displayed_chars": len(displayed),
            "truth_chars": len(truth_text),
        })

    lines = [
        "# Diagnose Report",
        "",
        "| block # | file:line | page URL | citation | class | displayed hash | truth hash | char counts |",
        "|---:|---|---|---|---|---|---|---|",
    ]
    citation_labels = []
    for row in rows:
        book, chapter, verses = row["citation"]
        sep = "編" if book == "詩編" else "章"
        citation_label = book + " " + chapter + sep + verses + "節"
        citation_labels.append(citation_label)
        lines.append(
            "| " + str(row["block"]) + " | " + row["file"] + ":" + str(row["line"]) +
            " | " + row["page"] + " | " + citation_label + " | " + row["class"] +
            " | " + row["displayed_hash"] + " | " + row["truth_hash"] +
            " | " + str(row["displayed_chars"]) + "/" + str(row["truth_chars"]) + " |"
        )
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    from collections import Counter
    counts = Counter(row["class"] for row in rows)
    print("blocks=" + str(len(rows)))
    print("unique_citations=" + str(len(unique)))
    print("truth_missing=" + str(sum(not v for v in truth.values())))
    for name in ("MATCH", "WRONG_VERSE", "PARTIAL", "MISMATCH"):
        print(name.lower() + "=" + str(counts[name]))


if __name__ == "__main__":
    main()
