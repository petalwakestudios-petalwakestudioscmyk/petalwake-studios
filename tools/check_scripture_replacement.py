#!/usr/bin/env python3
import csv
import html
import re
import subprocess
from pathlib import Path
from html.parser import HTMLParser


MANIFEST = Path("scripture-manifest.csv")
DIST = Path("dist")
JBS_CREDIT = "『聖書 聖書協会共同訳』©︎2018日本聖書協会"
OLD_CREDIT = "©1987, 1988 共同訳聖書実行委員会 日本聖書協会"


def normalize_rendered(text):
    return re.sub(r"\s+", "", html.unescape(text))


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


class ScriptureStyleParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripture_depth = 0
        self.forbidden = False

    def handle_starttag(self, tag, attrs):
        classes = dict(attrs).get("class", "")
        if "scripture-literary__text" in classes or "scripture-quote" in classes or "data-scripture" in classes:
            self.scripture_depth += 1
        elif self.scripture_depth and tag in ("b", "strong", "em", "u", "mark"):
            self.forbidden = True

    def handle_endtag(self, tag):
        if tag in ("p", "span") and self.scripture_depth:
            self.scripture_depth -= 1


def text_from_html(path):
    parser = TextExtractor()
    parser.feed(path.read_text(encoding="utf-8"))
    return "".join(parser.parts)


def main():
    with MANIFEST.open("r", newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))

    missing = [row["id"] for row in rows if not row["new_text_2018"].strip()]
    exact_fail = []
    attribution_fail = []
    pages_changed = set()

    for row in rows:
        new = row["new_text_2018"]
        if new not in row["full_verse_2018"]:
            exact_fail.append((row["id"], "NOT_SUBSTRING"))
        page = row["page_url"].strip()
        candidates = []
        for path in DIST.rglob("*.html"):
            try:
                normalized = normalize_rendered(text_from_html(path))
            except Exception:
                continue
            if normalize_rendered(new) in normalized:
                candidates.append(path)

        found = False
        ref = row["book"].strip() + " " + row["chapter"].strip()
        if row["book"].strip() == "詩編":
            ref += "編"
        else:
            ref += "章"
        ref += row["verse(s)"].strip().replace("-", "–").replace("–", "–") + "節"
        for path in candidates:
            normalized = normalize_rendered(text_from_html(path))
            if normalize_rendered(new) in normalized:
                found = True
                pages_changed.add(path.as_posix())
                if "聖書協会共同訳" not in normalized or normalize_rendered(ref) not in normalized:
                    attribution_fail.append((row["id"], "ATTRIBUTION"))
        if not found:
            route_path = DIST / page.strip("/").replace("/", "/")
            if (route_path / "index.html").exists():
                exact_fail.append((row["id"], "NOT_IN_BUILT_PAGE"))

    leftovers = []
    for path in DIST.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in (
            ".html", ".htm", ".xml", ".txt", ".json", ".js", ".mjs", ".rss",
        ):
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if "新共同訳" in text or OLD_CREDIT in text:
            leftovers.append(path.as_posix())

    styling_fail = []
    for path in DIST.rglob("*.html"):
        parser = ScriptureStyleParser()
        parser.feed(path.read_text(encoding="utf-8"))
        if parser.forbidden:
            styling_fail.append(path.as_posix())
        if "text-emphasis" in text.lower():
            styling_fail.append(path.as_posix())

    occurrence_count = 0
    unique = set()
    for row in rows:
        unique.add((row["book"], row["chapter"], row["verse(s)"]))
        new = row["new_text_2018"]
        for path in DIST.rglob("*"):
            if not path.is_file():
                continue
            if path.suffix.lower() not in (
                ".html", ".htm", ".xml", ".txt", ".json", ".js", ".mjs", ".rss",
            ):
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            if normalize_rendered(new) in normalize_rendered(text):
                occurrence_count += 1

    english_diff = subprocess.run(
        ["git", "diff", "--name-only", "438e7f4", "--",
         "*.astro", "*.ts", "*.json", "*.md", "*.txt"],
        capture_output=True,
        text=True,
        check=False,
    ).stdout.splitlines()

    print("missing_new_text=" + str(len(missing)))
    print("exact_match=" + ("PASS" if not exact_fail else "FLAG"))
    print("leftover_old_credit=" + ("PASS" if not leftovers else "FLAG"))
    print("verse_cap=" + ("PASS" if occurrence_count <= 250 else "FLAG"))
    print("styling=" + ("PASS" if not styling_fail else "FLAG"))
    print("attribution=" + ("PASS" if not attribution_fail else "FLAG"))
    print("occurrence_count=" + str(occurrence_count))
    print("unique_verse_count=" + str(len(unique)))
    print("english_diff_files_count=" + str(len(english_diff)))
    if exact_fail:
        print("exact_fail_rows=" + ",".join(sorted(set(row_id for row_id, _ in exact_fail))))
    if styling_fail:
        print("styling_fail_files=" + ",".join(sorted(set(styling_fail))))
    if attribution_fail:
        print("attribution_fail_rows=" + ",".join(sorted(set(row_id for row_id, _ in attribution_fail))))


if __name__ == "__main__":
    main()
