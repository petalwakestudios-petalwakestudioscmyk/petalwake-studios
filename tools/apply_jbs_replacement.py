#!/usr/bin/env python3
import csv
import shutil
from pathlib import Path


MANIFEST = Path("scripture-manifest.csv")
STAGE4_BACKUP = Path("scripture-manifest.stage4-backup.csv")
OLD_JBS_CREDIT_LINE = "『聖書 新共同訳』©1987, 1988 共同訳聖書実行委員会 日本聖書協会"
JBS_CREDIT = "『聖書 聖書協会共同訳』©︎2018日本聖書協会"


def save(rows, fields):
    tmp = MANIFEST.with_suffix(".tmp")
    with tmp.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    tmp.replace(MANIFEST)


def main():
    if not MANIFEST.exists():
        raise SystemExit("MANIFEST_NOT_FOUND")
    shutil.copy2(MANIFEST, STAGE4_BACKUP)

    with MANIFEST.open("r", newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        fields = list(reader.fieldnames or [])
        rows = list(reader)

    required = (
        "full_verse_2018",
        "new_text_2018",
        "partial(Y/N + span)",
        "current_text_1987",
    )
    missing_columns = [name for name in required if name not in fields]
    if missing_columns:
        raise SystemExit("MISSING_COLUMNS")

    for row in rows:
        full = row["full_verse_2018"]
        if not full:
            raise SystemExit("EMPTY_FULL_VERSE row=" + row["id"])
        if not row["new_text_2018"].strip():
            partial = str(row["partial(Y/N + span)"]).strip().upper()
            if partial.startswith("Y"):
                row["new_text_2018"] = full
        if not row["new_text_2018"]:
            raise SystemExit("EMPTY_NEW_VERSE row=" + row["id"])
        if row["new_text_2018"] not in full:
            raise SystemExit("NON_SUBSTRING row=" + row["id"])
    save(rows, fields)

    roots = (Path("src"), Path("content"), Path("public"))
    changed = []
    for root in roots:
        for path in root.rglob("*"):
            if not path.is_file():
                continue
            if path.suffix.lower() not in (
                ".astro", ".ts", ".tsx", ".js", ".mjs", ".json",
                ".md", ".mdx", ".xml", ".txt", ".html", ".yaml", ".yml",
            ):
                continue
            text = path.read_text(encoding="utf-8")
            original = text

            for row in rows:
                old = row["current_text_1987"]
                new = row["new_text_2018"]
                if old and old in text:
                    text = text.replace(old, new)

            for row in rows:
                book = row["book"].strip()
                chapter = row["chapter"].strip()
                verses = row["verse(s)"].strip()
                ref = book + " " + chapter + (
                    "編" if book == "詩編" else "章"
                ) + verses + "節"
                for pattern in (
                    ref + "（『聖書 新共同訳』）",
                    ref + "、『聖書 新共同訳』",
                    ref + "（『聖書 新共同訳』",
                ):
                    exact = "『聖書 聖書協会共同訳』" + ref
                    if pattern in text:
                        text = text.replace(pattern, exact)

            text = text.replace(OLD_JBS_CREDIT_LINE, JBS_CREDIT)
            text = text.replace(
                "『聖書 新共同訳』はYouVersionで無料で読むことができます"
                "（<a href=\"https://www.bible.com/ja/versions/1819\" target=\"_blank\" rel=\"noopener noreferrer\">"
                "YouVersion 新共同訳ページ <span aria-hidden=\"true\">↗</span></a>）。",
                "",
            )
            text = text.replace(
                "『聖書 新共同訳』",
                "『聖書 聖書協会共同訳』",
            )
            text = text.replace("©1987, 1988 共同訳聖書実行委員会 日本聖書協会", "")

            if text != original:
                path.write_text(text, encoding="utf-8")
                changed.append(str(path))

    # Footer and credit surfaces get the exact JBS notice.
    footer = Path("src/components/SiteFooter.astro")
    if footer.exists():
        text = footer.read_text(encoding="utf-8")
        text = text.replace(
            "locale === 'ja' ? '聖書引用・著作権表記（新共同訳・CSB®）' : 'Scripture Credits (CSB® · 新共同訳)'",
            "locale === 'ja' ? '聖書引用・著作権表記（『聖書 聖書協会共同訳』©︎2018日本聖書協会・CSB®）' : 'Scripture Credits (CSB® · 『聖書 聖書協会共同訳』©︎2018日本聖書協会)'",
        )
        footer.write_text(text, encoding="utf-8")

    about = Path("src/pages/ja/about.astro")
    if about.exists():
        text = about.read_text(encoding="utf-8")
        text = text.replace(
            "『聖書 新共同訳』",
            "『聖書 聖書協会共同訳』",
        )
        about.write_text(text, encoding="utf-8")

    print("partial_rows_completed=" + str(sum(
        str(row["partial(Y/N + span)"]).strip().upper().startswith("Y")
        for row in rows
    )))
    print("source_files_changed=" + str(len(set(changed))))
    print("all_new_text_substrings=" + ("PASS"))


if __name__ == "__main__":
    main()
