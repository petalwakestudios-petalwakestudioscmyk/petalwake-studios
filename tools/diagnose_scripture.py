#!/usr/bin/env python3
import csv
import hashlib
import html
import json
import random
import re
import subprocess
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


class DOMNode:
    def __init__(self, tag, attrs, parent=None, line=1):
        self.tag = tag
        self.attrs = dict(attrs)
        self.parent = parent
        self.line = line
        self.children = []

    def text_content(self):
        return "".join(
            child.text_content() if isinstance(child, DOMNode) else child
            for child in self.children
        )

    def descendants(self):
        result = []
        stack = list(reversed(self.children))
        while stack:
            child = stack.pop()
            if isinstance(child, DOMNode):
                result.append(child)
                stack.extend(reversed(child.children))
        return result


class DOMTreeParser(HTMLParser):
    VOID_TAGS = {
        "area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr",
    }

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = DOMNode("document", [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        if tag == "br":
            self.stack[-1].children.append("\n")
        node = DOMNode(tag, attrs, self.stack[-1], self.getpos()[0])
        self.stack[-1].children.append(node)
        if tag not in self.VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(
            DOMNode(tag, attrs, self.stack[-1], self.getpos()[0])
        )

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def normalized_visible(text):
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def read_page_tree(path):
    parser = DOMTreeParser()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser.root


def citation_nodes(node):
    classes = node.attrs.get("class", "")
    return (
        node.tag == "cite"
        or any(word in classes for word in ("cite", "citation", "scripture-ref"))
    )


def citation_for_node(node):
    ancestor = node
    while ancestor is not None:
        candidates = [
            item for item in ancestor.descendants()
            if item is not node and citation_nodes(item)
        ]
        parsed = []
        for candidate in candidates:
            cite_text = candidate.text_content()
            citation = parse_citation(cite_text)
            if citation:
                parsed.append((candidate, citation, cite_text))
        if parsed:
            return parsed[0][1], parsed[0][2]
        ancestor = ancestor.parent
    return None, ""


def find_rendered_target(path, expected):
    target = normalized_visible(expected)
    if not target:
        return None
    root = read_page_tree(path)
    candidates = []
    for node in root.descendants():
        visible = normalized_visible(node.text_content())
        if target in visible:
            candidates.append((len(visible), -node.line, node))
    if not candidates:
        return None
    candidates.sort(key=lambda item: (item[0], item[1]))
    _, _, node = candidates[0]
    return node, node.text_content()


def dist_path_for_page(page_url):
    route = page_url.strip("/")
    path = DIST / route / "index.html" if route else DIST / "index.html"
    if path.exists():
        return path
    alternate = DIST / (route + ".html")
    return alternate if alternate.exists() else path


def citation_label(parsed):
    if not parsed:
        return ""
    book, chapter, verses = parsed
    unit = "編" if book == "詩編" else "章"
    return book + " " + chapter + unit + verses + "節"


def save_truth(truth):
    TRUTH.write_text(
        json.dumps(truth, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def classify_block(displayed, citation, truth):
    displayed_norm = normalized_visible(displayed)
    key = citation_key(citation)
    truth_text = truth.get(key, "") if key else ""
    truth_norm = normalized_visible(truth_text)
    if not key:
        return "CITATION_NOT_FOUND", "", ""
    if not truth_norm:
        return "MISMATCH", truth_text, ""
    if displayed_norm == truth_norm:
        return "MATCH", truth_text, key
    for other_key, other_text in truth.items():
        if other_key != key and other_text and displayed_norm == normalized_visible(other_text):
            return "WRONG_VERSE", truth_text, key
    if displayed_norm and displayed_norm in truth_norm:
        return "PARTIAL", truth_text, key
    return "MISMATCH", truth_text, key


def manifest_rows():
    with MANIFEST.open("r", newline="", encoding="utf-8-sig") as handle:
        return list(csv.DictReader(handle))


def fetch_truth_for_citations(citations, truth):
    missing = [
        (key, citation)
        for key, citation in citations.items()
        if key not in truth
    ]
    if not missing:
        return
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=False,
            args=[
                "--lang=ja-JP",
                "--disable-features=Translate,TranslateUI",
                "--disable-translate",
            ],
        )
        context = browser.new_context(
            locale="ja-JP",
            extra_http_headers={"Accept-Language": "ja-JP,ja;q=0.9"},
        )
        context.add_init_script(
            "Object.defineProperty(navigator, 'languages', "
            "{get: () => ['ja-JP', 'ja']});"
        )
        page = context.new_page()
        try:
            for index, (key, (book, chapter, verses)) in enumerate(missing):
                if index:
                    time.sleep(random.uniform(4.0, 6.0))
                page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
                reason = jbs.stop_reason(page)
                if reason:
                    raise RuntimeError("JBS_STOP " + key + " " + reason)
                form = jbs.find_form(page)
                jbs.select_translation(form)
                jbs.select_testament(form, jbs.testament(book))
                jbs.select_book(form, book)
                range_value = jbs.split_range(verses)
                jbs.set_chapter_and_verse(
                    form,
                    chapter,
                    None if range_value and range_value[0] != range_value[1] else verses,
                )
                result = jbs.submit_form(form, page)
                try:
                    reason = jbs.stop_reason(result)
                    if reason:
                        raise RuntimeError("JBS_STOP " + key + " " + reason)
                    if not jbs.verify_translation(result):
                        raise RuntimeError("JBS_TRANSLATION_UNVERIFIED " + key)
                    text = jbs.extract_needed_text(result, chapter, verses)
                    if not text:
                        raise RuntimeError("JBS_RESULT_MISSING " + key)
                    truth[key] = text
                    save_truth(truth)
                finally:
                    result.close()
        finally:
            browser.close()


def main_manifest():
    subprocess.run(["npm", "run", "build"], check=True)
    rows = manifest_rows()
    if not TRUTH.exists():
        truth = {}
    else:
        truth = json.loads(TRUTH.read_text(encoding="utf-8"))

    diagnosed = []
    citations = {}
    for row in rows:
        page_path = dist_path_for_page(row["page_url"])
        expected = row.get("new_text_2018", "")
        found = find_rendered_target(page_path, expected) if page_path.exists() else None
        if found is None:
            diagnosed.append({
                "id": row["id"],
                "page": row["page_url"],
                "file": page_path.as_posix(),
                "line": 0,
                "citation": None,
                "displayed": "",
                "class": "NOT_FOUND_ON_PAGE",
            })
            continue
        node, displayed = found
        citation, _ = citation_for_node(node)
        if citation:
            key = citation_key(citation)
            citations.setdefault(key, citation)
        diagnosed.append({
            "id": row["id"],
            "page": row["page_url"],
            "file": page_path.as_posix(),
            "line": node.line,
            "citation": citation,
            "displayed": displayed,
            "class": "",
        })

    fetch_truth_for_citations(citations, truth)

    for item in diagnosed:
        if item["class"] == "NOT_FOUND_ON_PAGE":
            item["displayed_hash"] = sha("")
            item["truth_hash"] = sha("")
            item["displayed_chars"] = 0
            item["truth_chars"] = 0
            continue
        classification, truth_text, _ = classify_block(
            item["displayed"], item["citation"], truth
        )
        item["class"] = classification
        item["displayed_hash"] = sha(item["displayed"])
        item["truth_hash"] = sha(truth_text)
        item["displayed_chars"] = len(item["displayed"])
        item["truth_chars"] = len(truth_text)

    lines = [
        "# Manifest-Driven Scripture Diagnosis",
        "",
        "| row id | page_url | file:line | rendered citation | class | displayed hash | truth hash | char counts |",
        "|---|---|---|---|---|---|---|---:|",
    ]
    for item in diagnosed:
        lines.append(
            "| {id} | {page} | {file}:{line} | {citation} | {class_name} | "
            "{displayed_hash} | {truth_hash} | {displayed_chars}/{truth_chars} |".format(
                id=item["id"],
                page=item["page"],
                file=item["file"],
                line=item["line"],
                citation=citation_label(item["citation"]) or "—",
                class_name=item["class"],
                displayed_hash=item["displayed_hash"],
                truth_hash=item["truth_hash"],
                displayed_chars=item["displayed_chars"],
                truth_chars=item["truth_chars"],
            )
        )
    counts = {name: sum(item["class"] == name for item in diagnosed) for name in (
        "MATCH", "PARTIAL", "WRONG_VERSE", "MISMATCH",
        "NOT_FOUND_ON_PAGE", "CITATION_NOT_FOUND",
    )}
    other = len(diagnosed) - counts["MATCH"] - counts["PARTIAL"]
    lines.extend([
        "",
        "rows={0} MATCH={1} PARTIAL={2} other={3}".format(
            len(diagnosed), counts["MATCH"], counts["PARTIAL"], other
        ),
    ])
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("rows=" + str(len(diagnosed)))
    print("truth_citations=" + str(len(citations)))
    print("truth_cache_keys=" + str(len(truth)))
    print("MATCH=" + str(counts["MATCH"]))
    print("PARTIAL=" + str(counts["PARTIAL"]))
    print("other=" + str(other))


def main():
    if "--manifest" in sys.argv:
        main_manifest()
        return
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
