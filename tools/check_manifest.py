#!/usr/bin/env python3
import csv
import datetime
import difflib
import random
import re
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


MANIFEST = Path("scripture-manifest.csv")
PRECHECKS = Path("scripture-manifest.pre-checks.csv")
BACKUP = Path("scripture-manifest.backup.csv")
SEARCH_URL = "https://www.bible.or.jp/read/vers_search.html"
SOURCE_NOTE = "JBS 聖書本文検索 (bible.or.jp), {0}, automated lookup".format(
    datetime.date.today().isoformat()
)
CORRECTIONS_URL = ""

BAD_CHARS = ("\ufffd", "聕", "聻")
PAGE_TEXT_MARKERS = ("書名リスト", "次の", "前の", "検索", "件", "共同訳", "Copyright", "HOME")
LABEL_RE = re.compile(r"^\s*\d+\s*[:：]\s*[^/／]+[/／]")
CHAPTER_VERSE_RE = re.compile(r"\d+\s*[章編]\s*\d+\s*節")
NT_HINTS = (
    "マタイ", "マルコ", "ルカ", "ヨハネ", "使徒", "ローマ", "コリント",
    "ガラテヤ", "エフェソ", "フィリピ", "コロサイ", "テサロニケ",
    "テモテ", "テトス", "フィレモン", "ヘブライ", "ヤコブ", "ペトロ",
    "ユダ", "黙示録",
)


def testament(book):
    return "新約聖書" if any(hint in book for hint in NT_HINTS) else "旧約聖書"


def split_range(value):
    match = re.fullmatch(r"\s*(\d+)\s*(?:-|–|—|〜|、)\s*(\d+)\s*", value)
    if match:
        return int(match.group(1)), int(match.group(2))
    if re.fullmatch(r"\s*\d+\s*", value):
        return int(value), int(value)
    return None


def save(rows, fields):
    tmp = MANIFEST.with_suffix(".tmp")
    with tmp.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    tmp.replace(MANIFEST)


def integrity_issues(row):
    text = row.get("full_verse_2018", "")
    old = row.get("current_text_1987", "")
    issues = []
    if not text.strip():
        issues.append("EMPTY")
    if re.search(r"[A-Za-z]", text):
        issues.append("LATIN_LETTERS")
    if CHAPTER_VERSE_RE.search(text) or LABEL_RE.match(text):
        issues.append("LABEL_LEFT_IN")
    if any(marker in text for marker in PAGE_TEXT_MARKERS):
        issues.append("PAGE_TEXT")
    if any(char in text for char in BAD_CHARS):
        issues.append("GARBLED")
    if old and text.replace("\n", "") == old.replace("\n", "").strip():
        issues.append("SAME_AS_1987")
    if not str(row.get("partial(Y/N + span)", "")).strip().upper().startswith("Y"):
        if old:
            ratio = len(text) / max(len(old.replace("\n", "")), 1)
            if ratio < 0.6 or ratio > 1.6:
                issues.append("LENGTH")
    verses = split_range(row["verse(s)"].strip())
    if verses and verses[0] != verses[1]:
        line_count = len([line for line in text.splitlines() if line.strip()])
        if line_count != verses[1] - verses[0] + 1:
            issues.append("MULTI_VERSE_MISMATCH")
    sentences = re.split(r"[。！？\n]+", text)
    for sentence in sentences:
        if sentence and text.count(sentence.strip()) > 1:
            issues.append("DUPLICATE_CONTENT")
            break
    return issues


def stop_reason(page):
    try:
        if page.url and ("captcha" in page.url.lower() or "error" in page.url.lower()):
            return "ERROR_PAGE_OR_CAPTCHA"
        body = page.locator("body").inner_text(timeout=3000)
    except Exception:
        return "PAGE_READ_ERROR"
    markers = (
        ("reCAPTCHA", "CAPTCHA"),
        ("captcha", "CAPTCHA"),
        ("自動アクセス制限", "RATE_LIMIT"),
        ("アクセス制限", "RATE_LIMIT"),
        ("しばらく時間をおいて", "RATE_LIMIT"),
        ("エラーが発生", "ERROR_PAGE"),
        ("ページが見つかりません", "ERROR_PAGE"),
    )
    for marker, reason in markers:
        if marker in body:
            return reason
    return None


def find_form(page):
    page.wait_for_load_state("domcontentloaded", timeout=30000)
    heading = page.get_by_text("書名・章・節から探す", exact=True)
    if heading.count():
        form = heading.first.locator("xpath=ancestor::form[1]")
        if form.count():
            return form
    form = page.locator("form").filter(has_text="聖書協会共同訳")
    if form.count():
        return form.first
    raise RuntimeError("FORM_NOT_FOUND")


def select_translation(form):
    radio = form.locator('input[type="radio"][name="trans"][value="si"]')
    if radio.count():
        radio.evaluate("(node) => node.click()")
        return
    raise RuntimeError("TRANSLATION_NOT_FOUND")


def select_testament(form, book):
    value = "new" if testament(book) == "新約聖書" else "old"
    radio = form.locator(
        'input[type="radio"][name="testamenttype"][value="{0}"]'.format(value)
    )
    if radio.count():
        radio.evaluate("(node) => node.click()")
        time.sleep(1)
        return
    raise RuntimeError("TESTAMENT_NOT_FOUND")


def select_book(form, book):
    for select in form.locator("select:visible").all():
        options = select.locator("option").evaluate_all(
            "(nodes) => nodes.map((node) => node.textContent.trim())"
        )
        if book in options:
            select.select_option(label=book, timeout=5000)
            return
    raise RuntimeError("BOOK_NAME_MISMATCH")


def set_fields(form, chapter, verses):
    chapter_field = form.locator('input[name="chapterKeyword"]')
    verse_field = form.locator('input[name="sectionKeyword"]')
    if not chapter_field.count() or not verse_field.count():
        raise RuntimeError("FORM_FIELDS_NOT_FOUND")
    chapter_field.fill(str(int(chapter)))
    verse_field.fill("" if split_range(verses) and split_range(verses)[0] != split_range(verses)[1] else str(int(verses)))


def submit(form, page):
    link = form.locator('a[onclick^="biblesearchsubmit"]')
    if not link.count():
        raise RuntimeError("SEARCH_BUTTON_NOT_FOUND")
    with page.expect_popup(timeout=60000) as popup:
        link.first.evaluate("(el) => el.click()")
    result = popup.value
    result.wait_for_load_state("domcontentloaded", timeout=60000)
    result.wait_for_timeout(2000)
    return result


def extract_single_row(page, chapter, verses):
    range_value = split_range(verses)
    if range_value and range_value[0] != range_value[1]:
        return None
    verse_number = range_value[0] if range_value else int(verses)
    rows = page.evaluate(
        """
        () => [...document.querySelectorAll('li, tr, p, dd, dt, div, span')]
          .map((node) => node.textContent || '')
          .filter((text) => /^\\s*\\d+\\s*[:：]/.test(text))
        """
    )
    for raw in rows:
        match = re.match(
            r"^\s*\d+\s*[:：]\s*[^/／]+\s*[/／]\s*(\d+)\s*[章編]\s*(\d+)\s*節",
            raw,
        )
        if not match:
            continue
        if int(match.group(1)) == int(chapter) and int(match.group(2)) == verse_number:
            text = re.sub(
                r"^\s*\d+\s*[:：]\s*[^/／]+\s*[/／]\s*\d+\s*[章編]\s*\d+\s*節\s*",
                "",
                raw,
                count=1,
            ).strip()
            return text if text else None
    return None


def find_correction_link(page):
    for text in ("聖書語句訂正一覧", "訂正一覧"):
        link = page.get_by_text(text, exact=False).first
        if link.count():
            href = link.evaluate("(node) => node.closest('a')?.href || ''")
            if href:
                return href
    return ""


def longest_common_span(old, full):
    if not old or not full:
        return None
    sequence = difflib.SequenceMatcher(
        None,
        old.replace(" ", "").replace("　", "").replace("\n", ""),
        full.replace("\n", ""),
        autojunk=False,
    )
    match = max(sequence.get_matching_blocks(), key=lambda item: item.size)
    if match.size < 6:
        return None
    anchor = match.b
    before = max(
        [pos for pos in (full.rfind("。", 0, anchor), full.rfind("」", 0, anchor),
                         full.rfind("\n", 0, anchor), full.rfind("、", 0, anchor))],
        default=-1,
    )
    start = before + 1
    after_candidates = [
        pos for pos in (
            full.find("。", anchor + match.size),
            full.find("」", anchor + match.size),
            full.find("\n", anchor + match.size),
        ) if pos >= 0
    ]
    end = min(after_candidates) + 1 if after_candidates else len(full)
    if end <= start or start >= len(full):
        return None
    return start, end


def main():
    if not MANIFEST.exists():
        raise SystemExit("MANIFEST_NOT_FOUND")
    if not PRECHECKS.exists():
        shutil.copy2(MANIFEST, PRECHECKS)
    if not BACKUP.exists():
        shutil.copy2(MANIFEST, BACKUP)

    with MANIFEST.open("r", newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        fields = list(reader.fieldnames or [])
        rows = list(reader)
    if "full_verse_2018" not in fields:
        fields.append("full_verse_2018")
        for row in rows:
            row["full_verse_2018"] = ""

    check1 = {}
    for row in rows:
        issues = integrity_issues(row)
        check1[row["id"]] = issues

    flagged = [row for row in rows if check1[row["id"]]]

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
        page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
        stop = stop_reason(page)
        if stop:
            check1 = {row["id"]: ["STOP_" + stop] for row in rows}
            browser.close()
        else:
            correction_url = find_correction_link(page)
            groups = {}
            for row in rows:
                key = (row["book"].strip(), row["chapter"].strip(), row["verse(s)"].strip())
                groups.setdefault(key, []).append(row)

            refs_to_refetch = {}
            for row in flagged:
                key = (row["book"].strip(), row["chapter"].strip(), row["verse(s)"].strip())
                refs_to_refetch.setdefault(key, []).append(row)
            keys = list(refs_to_refetch)
            for index, (key) in enumerate(keys):
                if index:
                    time.sleep(random.uniform(4.0, 6.0))
                book, chapter, verses = key
                if not any(check1[row["id"]] for row in refs_to_refetch[key]):
                    continue
                try:
                    page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
                    if stop_reason(page):
                        break
                    form = find_form(page)
                    select_translation(form)
                    select_testament(form, book)
                    select_book(form, book)
                    set_fields(form, chapter, verses)
                    result = submit(form, page)
                    if stop_reason(result):
                        result.close()
                        break
                    range_value = split_range(verses)
                    if range_value and range_value[0] != range_value[1]:
                        text = None
                    else:
                        text = extract_single_row(result, chapter, verses)
                    result.close()
                    if text is None:
                        continue
                    probe = dict(refs_to_refetch[key][0])
                    probe["full_verse_2018"] = text
                    probe_issues = integrity_issues(probe)
                    if not probe_issues:
                        for row in refs_to_refetch[key]:
                            row["full_verse_2018"] = text
                            row["source_reference_checked"] = SOURCE_NOTE
                            check1[row["id"]] = []
                        save(rows, fields)
                except Exception as exc:
                    for row in refs_to_refetch[key]:
                        check1[row["id"]] = ["REFETCH_" + type(exc).__name__.upper()]

            correction_entries = {}
            if correction_url:
                try:
                    correction_page = context.new_page()
                    correction_page.goto(correction_url, wait_until="domcontentloaded", timeout=30000)
                    if not stop_reason(correction_page):
                        body = correction_page.locator("body").inner_text(timeout=3000)
                        for key, group in groups.items():
                            book, chapter, verses = key
                            if book not in body:
                                continue
                            pattern = re.compile(
                                r"(?:^|[^0-9])" + re.escape(str(int(chapter))) + r"(?:章|編)[^\n]*"
                                r"(?:^|[^0-9])" + re.escape(str(int(split_range(verses)[0] if split_range(verses) else int(verses)))) +
                                r"(?:節|[^\n]*)",
                                re.M,
                            )
                            entries = correction_page.evaluate(
                                """
                                (args) => [...document.querySelectorAll('li, p, dd, tr, div')]
                                  .map((node) => ({
                                    text: (node.textContent || '').trim(),
                                    html: node.innerHTML || ''
                                  }))
                                  .filter((item) => item.text.includes(args[0]))
                                  .map((item) => item.text)
                                  .filter((text, index, arr) => arr.indexOf(text) === index)
                                """,
                                [book],
                            )
                            matched = []
                            for entry in entries:
                                verse_number = split_range(verses)
                                if verse_number:
                                    first, last = verse_number
                                else:
                                    first = last = int(verses)
                                if re.search(r"(?:^|[^0-9])" + str(int(chapter)) + r"(?:章|編)", entry):
                                    if any(
                                        re.search(r"(?:^|[^0-9])" + str(number) + r"(?:節|[^0-9]|$)", entry)
                                        for number in range(first, last + 1)
                                    ):
                                        matched.append(entry)
                            if matched:
                                correction_entries[key] = "\n".join(matched)
                    correction_page.close()
                except Exception:
                    pass
            browser.close()

    now = datetime.date.today().isoformat()
    if not correction_entries:
        corrections_text = (
            "No manifest verses appear in the corrections list\n"
            "Page URL: " + (correction_url or "linked from " + SEARCH_URL) + "\n"
            "Date checked: " + now + "\n"
        )
    else:
        lines = [
            "聖書語句訂正一覧（聖書 聖書協会共同訳）",
            "Page URL: " + (correction_url or "linked from " + SEARCH_URL),
            "Date checked: " + now,
            "",
        ]
        for key, entry in correction_entries.items():
            book, chapter, verses = key
            ids = [row["id"] for row in rows if row["book"].strip() == book and row["chapter"].strip() == chapter and row["verse(s)"].strip() == verses]
            lines.append("row id(s): " + ", ".join(ids))
            lines.append("reference: " + book + " " + chapter + "章" + verses + "節")
            lines.append(entry)
            lines.append("")
        corrections_text = "\n".join(lines)
    Path("corrections-review.md").write_text(corrections_text, encoding="utf-8")

    partial_lines = [
        "Partial 2018 span proposals",
        "Date: " + now,
        "",
    ]
    partial_results = {}
    for row in rows:
        if not str(row.get("partial(Y/N + span)", "")).strip().upper().startswith("Y"):
            continue
        full = row.get("full_verse_2018", "")
        old = row.get("current_text_1987", "")
        span = longest_common_span(old, full)
        if span:
            start, end = span
            proposal = full[start:end]
            kind = "span"
            if not proposal:
                start = 0
                end = len(full)
                proposal = full
                kind = "full verse"
        else:
            start = 0
            end = len(full)
            proposal = full
            kind = "full verse"
            reason = "No clean shared sentence or clause anchor was found"
        partial_lines.extend([
            "row id: " + row["id"],
            "reference: " + row["book"].strip() + " " + row["chapter"].strip() + "章" + row["verse(s)"].strip() + "節",
            "partial-column description: " + row.get("partial(Y/N + span)", ""),
            "1987 quote:",
            old,
            "full 2018 verse:",
            full,
            "PROPOSED 2018 " + kind + ":",
            proposal,
            "start/end character indices: " + str(start) + "/" + str(end),
            "reason: " + (reason if span is None else "Longest shared clause/sentence anchor"),
            "",
        ])
        partial_results[row["id"]] = kind

    Path("partials-review.md").write_text("\n".join(partial_lines), encoding="utf-8")

    print("row id | reference | check 1 | check 2 | partial proposal")
    for row in rows:
        ref = row["book"].strip() + " " + row["chapter"].strip() + "章" + row["verse(s)"].strip() + "節"
        issues = check1[row["id"]]
        c1 = "PASS" if not issues else "FLAG " + "+".join(issues)
        c2 = "CORRECTION_CHECK" if (row["book"].strip(), row["chapter"].strip(), row["verse(s)"].strip()) in correction_entries else "PASS"
        partial = partial_results.get(row["id"], "n/a")
        print("{0} | {1} | {2} | {3} | {4}".format(row["id"], ref, c1, c2, partial))


if __name__ == "__main__":
    main()
