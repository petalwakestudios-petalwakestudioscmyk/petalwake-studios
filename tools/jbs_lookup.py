#!/usr/bin/env python3
import csv
import datetime
import random
import re
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright


MANIFEST = Path("scripture-manifest.csv")
BACKUP = Path("scripture-manifest.backup.csv")
SEARCH_URL = "https://www.bible.or.jp/read/vers_search.html"
SOURCE_NOTE = "JBS 聖書本文検索 (bible.or.jp), {0}, automated lookup".format(
    datetime.date.today().isoformat()
)
LABEL_RE = re.compile(
    r"^\s*\d+\s*[:：]\s*[^/／]+[/／]\s*\d+\s*[章編]\s*\d+\s*節\s*"
)
BAD_CHARS = ("\ufffd", "聕", "聻")
NT_HINTS = (
    "マタイ",
    "マルコ",
    "ルカ",
    "ヨハネ",
    "使徒",
    "ローマ",
    "コリント",
    "ガラテヤ",
    "エフェソ",
    "フィリピ",
    "コロサイ",
    "テサロニケ",
    "テモテ",
    "テトス",
    "フィレモン",
    "ヘブライ",
    "ヤコブ",
    "ペトロ",
    "ユダ",
    "黙示録",
)


def testament(book):
    return "新約聖書" if any(hint in book for hint in NT_HINTS) else "旧約聖書"


def save(rows, fields):
    tmp = MANIFEST.with_suffix(".tmp")
    with tmp.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    tmp.replace(MANIFEST)


def split_range(value):
    match = re.fullmatch(r"\s*(\d+)\s*(?:-|–|—|〜|、)\s*(\d+)\s*", value)
    if match:
        return int(match.group(1)), int(match.group(2))
    if re.fullmatch(r"\s*\d+\s*", value):
        return int(value), int(value)
    return None


def ref_text(book, chapter, verses):
    return "{0} {1}章{2}節".format(book, chapter, verses)


def stop_reason(page):
    try:
        if page.url and ("error" in page.url.lower() or "captcha" in page.url.lower()):
            return "ERROR_PAGE_OR_CAPTCHA"
        body = page.locator("body").inner_text(timeout=3000)
    except Exception:
        return "PAGE_READ_ERROR"
    lower = body.lower()
    markers = (
        ("reCAPTCHA", "CAPTCHA"),
        ("captcha", "CAPTCHA"),
        ("自動アクセス制限", "RATE_LIMIT"),
        ("アクセス制限", "RATE_LIMIT"),
        ("しばらく時間をおいて", "RATE_LIMIT"),
        ("エラーが発生", "ERROR_PAGE"),
        ("ページが見つかりません", "ERROR_PAGE"),
        ("サーバーエラー", "ERROR_PAGE"),
    )
    for marker, reason in markers:
        if marker in body or marker.lower() in lower:
            return reason
    return None


def find_form(page):
    page.wait_for_load_state("domcontentloaded", timeout=30000)
    heading = page.get_by_text("書名・章・節から探す", exact=True)
    if heading.count():
        form = heading.first.locator("xpath=ancestor::form[1]")
        if form.count():
            return form
    form = page.locator("form").filter(has_text="聖書協会共同訳").filter(
        has_text="書名"
    )
    if form.count():
        return form.first
    form = page.locator("form").filter(has_text="聖書協会共同訳")
    if form.count():
        return form.first
    raise RuntimeError("FORM_NOT_FOUND")


def select_translation(form):
    radio = form.locator('input[type="radio"][name="trans"][value="si"]')
    if radio.count():
        radio.evaluate("(node) => node.click()")
        return
    for label in form.locator("label").all():
        if "聖書協会共同訳" in label.inner_text(timeout=1000):
            radio = label.locator('input[type="radio"]')
            if radio.count():
                radio.check(timeout=5000)
                return
    raise RuntimeError("TRANSLATION_RADIO_NOT_FOUND")


def select_testament(form, value):
    radio_value = "old" if value == "旧約聖書" else "new"
    radio = form.locator(
        'input[type="radio"][name="testamenttype"][value="{0}"]'.format(radio_value)
    )
    if radio.count():
        radio.evaluate("(node) => node.click()")
        time.sleep(1.0)
        return
    raise RuntimeError("TESTAMENT_RADIO_NOT_FOUND")


def select_book(form, book):
    for select in form.locator("select:visible").all():
        options = select.locator("option").evaluate_all(
            "(nodes) => nodes.map((node) => node.textContent.trim())"
        )
        if book in options:
            select.select_option(label=book, timeout=5000)
            return
    raise RuntimeError("BOOK_NOT_FOUND")


def set_chapter_and_verse(form, chapter, verse_value):
    chapter_field = form.locator('input[name="chapterKeyword"]')
    if not chapter_field.count():
        raise RuntimeError("CHAPTER_FIELD_NOT_FOUND")
    chapter_field.fill(str(int(chapter)))
    verse_field = form.locator('input[name="sectionKeyword"]')
    if verse_field.count():
        verse_field.fill("" if verse_value is None else str(int(verse_value)))
    elif verse_value is not None:
        raise RuntimeError("VERSE_FIELD_NOT_FOUND")


def submit_form(form, page):
    link = form.locator('a[onclick^="biblesearchsubmit"]')
    if not link.count():
        raise RuntimeError("SEARCH_BUTTON_NOT_FOUND")
    with page.expect_popup(timeout=60000) as popup_info:
        link.first.evaluate("(el) => el.click()")
    result_page = popup_info.value
    result_page.wait_for_load_state("domcontentloaded", timeout=60000)
    result_page.wait_for_timeout(2000)
    return result_page


def verify_translation(page):
    radio_selected = page.evaluate(
        """
        () => {
          const radio = document.querySelector('input[type="radio"][name="trans"]:checked');
          return !!radio && radio.value === 'si';
        }
        """
    )
    if radio_selected:
        return True
    return page.evaluate(
        """
        () => {
          const text = document.body ? (document.body.textContent || '') : '';
          const si = [...document.querySelectorAll('input, option, select')].some((node) => {
            if (node.value === 'si') return true;
            if (node.selected && node.textContent && node.textContent.includes('聖書協会共同訳')) return true;
            return false;
          });
          return si || text.includes('聖書協会共同訳');
        }
        """
    )


def extract_rows(page):
    return page.evaluate(
        """
        () => {
          const start = /^\\s*\\d+\\s*[:：]\\s*[^/／]+[/／]\\s*\\d+\\s*[章編]\\s*\\d+\\s*節/;
          const candidates = [];
          const nodes = document.querySelectorAll('li, tr, p, dd, dt, div, span');
          for (const node of nodes) {
            const text = node.textContent || '';
            if (!start.test(text)) continue;
            candidates.push(text);
          }
          return [...new Set(candidates)];
        }
        """
    )


def extract_needed_text(page, chapter, verses):
    raw_rows = extract_rows(page)
    if not raw_rows:
        return None
    range_value = split_range(verses)
    needed = range_value
    if needed is None:
        return None
    first, last = needed
    selected = []
    chapter_number = str(int(chapter))
    label_for_row = re.compile(
        r"^\s*\d+\s*[:：]\s*[^/／]+\s*[/／]\s*(\d+)\s*[章編]\s*(\d+)\s*節"
    )
    for raw in raw_rows:
        match = label_for_row.match(raw)
        if not match:
            continue
        row_chapter = int(match.group(1))
        row_verse = int(match.group(2))
        if row_chapter == int(chapter_number) and first <= row_verse <= last:
            text = LABEL_RE.sub("", raw, count=1).strip()
            if text:
                selected.append(text)
    if not selected:
        return None
    return "\n".join(selected)


def issues(text, old):
    found = []
    if not text:
        found.append("EMPTY_TEXT")
    if any(char in text for char in BAD_CHARS):
        found.append("GARBLED_CHARACTER")
    if re.search(r"[A-Za-z]", text):
        found.append("LATIN_LETTER")
    if old and text == old.strip():
        found.append("IDENTICAL_TO_1987")
    return found


def find_correction_link(page):
    link = page.get_by_text("聖書語句訂正一覧", exact=False).first
    if link.count():
        try:
            return link.evaluate("(node) => node.closest('a')?.href || ''")
        except Exception:
            return ""
    return ""


def correction_matches(page, manifest_groups):
    reason = []
    body = page.locator("body").inner_text(timeout=3000)
    for (book, chapter, verses), group in manifest_groups.items():
        if book not in body:
            continue
        chapter_pattern = r"(^|[^0-9])" + re.escape(str(int(chapter))) + r"([^0-9]|$)"
        if not re.search(chapter_pattern, body):
            continue
        range_value = split_range(verses)
        if range_value:
            first, last = range_value
            verse_numbers = range(first, last + 1)
        else:
            verse_numbers = (int(verses),)
        if any(
            re.search(
                r"(^|[^0-9])" + re.escape(str(number)) + r"([^0-9]|$)",
                body,
            )
            for number in verse_numbers
        ):
            reason.append("{0}|{1}|{2}".format(book, chapter, verses))
    return reason


def main():
    if not MANIFEST.exists():
        raise SystemExit("SCRIPTURE_MANIFEST_NOT_FOUND")
    shutil.copy2(MANIFEST, BACKUP)

    with MANIFEST.open("r", newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        fields = list(reader.fieldnames or [])
        rows = list(reader)
    if "full_verse_2018" not in fields:
        fields.append("full_verse_2018")
        for row in rows:
            row["full_verse_2018"] = ""

    groups = {}
    for row in rows:
        key = (
            row["book"].strip(),
            row["chapter"].strip(),
            row["verse(s)"].strip(),
        )
        groups.setdefault(key, []).append(row)

    todo = [
        (key, group)
        for key, group in groups.items()
        if not all((row.get("full_verse_2018") or "").strip() for row in group)
    ]
    summary = []
    correction_flags = {}

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=False,
            args=["--lang=ja-JP", "--disable-features=Translate,TranslateUI"],
        )
        context = browser.new_context(
            locale="ja-JP",
            extra_http_headers={"Accept-Language": "ja-JP,ja;q=0.9"},
        )
        context.add_init_script(
            """
            Object.defineProperty(navigator, 'languages', {
              get: () => ['ja-JP', 'ja']
            });
            """
        )
        page = context.new_page()
        response = page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
        if response is None or response.status >= 400:
            print("STOP reference=SEARCH status=ERROR_PAGE")
            browser.close()
            return
        stop = stop_reason(page)
        if stop:
            print("STOP reference=SEARCH status=" + stop)
            browser.close()
            return
        try:
            form = find_form(page)
        except Exception as exc:
            print("STOP reference=SEARCH status=" + str(exc))
            browser.close()
            return

        correction_url = find_correction_link(page)
        if not correction_url:
            correction_url = ""

        for index, ((book, chapter, verses), group) in enumerate(todo, 1):
            ref = ref_text(book, chapter, verses)
            partial = any(
                str(row.get("partial(Y/N + span)", "")).strip().upper().startswith("Y")
                for row in group
            )
            if correction_url:
                pass

            if index > 1:
                time.sleep(random.uniform(4.0, 6.0))

            try:
                page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
                stop = stop_reason(page)
                if stop:
                    print("STOP reference={0} status={1}".format(ref, stop))
                    break
                form = find_form(page)
                select_translation(form)
                select_testament(form, testament(book))
                select_book(form, book)

                range_value = split_range(verses)
                verse_input = None if range_value else verses
                set_chapter_and_verse(form, chapter, verse_input)
                results_page = submit_form(form, page)
                stop = stop_reason(results_page)
                if stop:
                    print("STOP reference={0} status={1}".format(ref, stop))
                    results_page.close()
                    break
                if not verify_translation(results_page):
                    summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", "TRANSLATION_NOT_VERIFIED", partial))
                    results_page.close()
                    continue

                text = None
                for _ in range(5):
                    text = extract_needed_text(results_page, chapter, verses)
                    if text is not None:
                        break
                    results_page.wait_for_timeout(1000)
                if text is None:
                    summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", "RESULT_ROW_NOT_FOUND", partial))
                    results_page.close()
                    continue

                old = group[0].get("current_text_1987", "")
                found_issues = issues(text, old)
                if found_issues:
                    summary.append(((book, chapter, verses), ref, len(group), len(text), "FLAG", "+".join(found_issues), partial))
                    results_page.close()
                    continue

                for row in group:
                    row["full_verse_2018"] = text
                    row["source_reference_checked"] = SOURCE_NOTE
                    if not partial:
                        row["new_text_2018"] = text
                save(rows, fields)
                summary.append(((book, chapter, verses), ref, len(group), len(text), "PASS", "FILLED", partial))
                results_page.close()
            except RuntimeError as exc:
                summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", str(exc), partial))
                continue
            except PlaywrightTimeoutError:
                summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", "PAGE_TIMEOUT", partial))
                continue
            except Exception:
                summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", "LOOKUP_ERROR", partial))
                continue

        for (book, chapter, verses), group in todo:
            if all((row.get("full_verse_2018") or "").strip() for row in group):
                continue
            ref = ref_text(book, chapter, verses)
            partial = any(
                str(row.get("partial(Y/N + span)", "")).strip().upper().startswith("Y")
                for row in group
            )
            if len(summary) > 0:
                time.sleep(random.uniform(4.0, 6.0))
            try:
                page.goto(SEARCH_URL, wait_until="domcontentloaded", timeout=30000)
                stop = stop_reason(page)
                if stop:
                    continue
                form = find_form(page)
                select_translation(form)
                select_testament(form, testament(book))
                select_book(form, book)
                range_value = split_range(verses)
                set_chapter_and_verse(
                    form,
                    chapter,
                    None if range_value else verses,
                )
                results_page = submit_form(form, page)
                if stop_reason(results_page):
                    results_page.close()
                    continue
                if not verify_translation(results_page):
                    results_page.close()
                    continue
                text = None
                for _ in range(5):
                    text = extract_needed_text(results_page, chapter, verses)
                    if text is not None:
                        break
                    results_page.wait_for_timeout(1000)
                if text is None:
                    results_page.close()
                    continue
                old = group[0].get("current_text_1987", "")
                found_issues = issues(text, old)
                if found_issues:
                    summary = [
                        item for item in summary
                        if item[0] != (book, chapter, verses)
                    ]
                    summary.append(((book, chapter, verses), ref, len(group), len(text), "FLAG", "+".join(found_issues), partial))
                    results_page.close()
                    continue
                for row in group:
                    row["full_verse_2018"] = text
                    row["source_reference_checked"] = SOURCE_NOTE
                    if not partial:
                        row["new_text_2018"] = text
                save(rows, fields)
                summary = [
                    item for item in summary
                    if item[0] != (book, chapter, verses)
                ]
                summary.append(((book, chapter, verses), ref, len(group), len(text), "PASS", "FILLED", partial))
                results_page.close()
            except Exception:
                summary = [
                    item for item in summary
                    if item[0] != (book, chapter, verses)
                ]
                summary.append(((book, chapter, verses), ref, len(group), 0, "FLAG", "DIRECT_LOOKUP_ERROR", partial))

        if correction_url:
            try:
                page.goto(correction_url, wait_until="domcontentloaded", timeout=30000)
                stop = stop_reason(page)
                if not stop:
                    correction_matches_found = correction_matches(page, groups)
                    for match in correction_matches_found:
                        correction_flags.setdefault(match, "CORRECTION_CHECK")
            except Exception:
                for (book, chapter, verses), group in groups.items():
                    correction_flags.setdefault(
                        "{0}|{1}|{2}".format(book, chapter, verses),
                        "CORRECTION_PAGE_LOOKUP_ERROR",
                    )

        browser.close()

    print("reference | rows_filled | char_count | result | reason | partial_trim")
    for key, ref, row_count, char_count, result, reason, partial in summary:
        trim = "NEEDS_TRIM" if partial else "-"
        correction = correction_flags.get("|".join(key), "")
        if correction:
            reason = reason + "+" + correction
        print(
            "{0} | {1} | {2} | {3} | {4} | {5}".format(
                ref, row_count, char_count, result, reason, trim
            )
        )
    print("summary_total={0} summary_filled={1}".format(
        len(summary),
        sum(1 for item in summary if item[4] == "PASS"),
    ))


if __name__ == "__main__":
    main()
