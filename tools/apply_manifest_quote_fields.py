#!/usr/bin/env python3
import csv
import json
import re
from pathlib import Path


MANIFEST = Path("scripture-manifest.csv")


def replace_single_string_property(text, property_name, new_value):
    pattern = re.compile(
        r"(" + re.escape(property_name) + r"\s*:\s*)([\"'])(.*?)\2",
        re.S,
    )
    match = pattern.search(text)
    if not match:
        return text
    replacement = json.dumps(new_value, ensure_ascii=False)
    return text[:match.start()] + match.group(1) + replacement + text[match.end():]


def replace_nth_string_property(text, property_name, index, new_value):
    pattern = re.compile(
        r"(" + re.escape(property_name) + r"\s*:\s*)([\"'])(.*?)\2",
        re.S,
    )
    matches = list(pattern.finditer(text))
    if len(matches) <= index:
        return text
    match = matches[index]
    replacement = json.dumps(new_value, ensure_ascii=False)
    return text[:match.start()] + match.group(1) + replacement + text[match.end():]


def main():
    with MANIFEST.open("r", newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))
    by_id = {row["id"]: row for row in rows}

    path = Path("src/i18n/ja.ts")
    text = path.read_text(encoding="utf-8")
    text = replace_nth_string_property(text, "scriptureQuote", 0, by_id["001"]["new_text_2018"])
    path.write_text(text, encoding="utf-8")

    path = Path("src/pages/ja/discover-hope.astro")
    text = path.read_text(encoding="utf-8")
    pattern = re.compile(
        r'(<p class="scripture-literary__text">)(.*?)(</p>)',
        re.S,
    )
    matches = list(pattern.finditer(text))
    replacements = [
        by_id["002"]["new_text_2018"],
        by_id["003"]["new_text_2018"],
        by_id["004"]["new_text_2018"],
    ]
    for index in range(len(replacements)):
        if len(matches) <= index:
            break
        match = matches[index]
        value = replacements[index].replace("\n", "<br />")
        text = text[:match.start()] + match.group(1) + value + match.group(3) + text[match.end():]
        pattern = re.compile(
            r'(<p class="scripture-literary__text">)(.*?)(</p>)',
            re.S,
        )
        matches = list(pattern.finditer(text))
    path.write_text(text, encoding="utf-8")

    path = Path("src/data/for-tonight.ts")
    text = path.read_text(encoding="utf-8")
    text = replace_nth_string_property(text, "scriptureQuote", 0, by_id["005"]["new_text_2018"])
    path.write_text(text, encoding="utf-8")

    path = Path("src/data/for-tonight-feelings.ts")
    text = path.read_text(encoding="utf-8")
    ja_indexes = [0, 2, 4, 6, 8, 10, 12]
    for local_index, row_id in enumerate(("006", "007", "008", "009", "010", "011", "012")):
        text = replace_nth_string_property(
            text,
            "scriptureQuote",
            ja_indexes[local_index],
            by_id[row_id]["new_text_2018"],
        )
    path.write_text(text, encoding="utf-8")

    path = Path("src/data/film-reflections-archive.ts")
    text = path.read_text(encoding="utf-8")
    matches = list(re.finditer(r"scriptureQuote\s*:", text))
    if len(matches) >= 2:
        start = matches[1].start()
        pattern = re.compile(r"(scriptureQuote\s*:\s*)([\"'])(.*?)\2", re.S)
        match = pattern.search(text, start)
        if match:
            replacement = json.dumps(by_id["013"]["new_text_2018"], ensure_ascii=False)
            text = text[:match.start()] + match.group(1) + replacement + text[match.end():]
    path.write_text(text, encoding="utf-8")

    story_ids = ("014", "015", "016", "017", "018", "019", "020", "021", "022")
    for row_id in story_ids:
        row = by_id[row_id]
        file_path = None
        for candidate in Path("content/stories").glob("*.json"):
            if row["file_path"].strip() == str(candidate):
                file_path = candidate
                break
        if file_path is None:
            continue

        data = json.loads(file_path.read_text(encoding="utf-8"))
        changed = False

        def walk(value):
            nonlocal changed
            if isinstance(value, dict):
                attribution = value.get("attribution", "")
                text_value = value.get("text")
                if isinstance(attribution, str) and isinstance(text_value, str):
                    book = row["book"].strip()
                    chapter = row["chapter"].strip()
                    verses = row["verse(s)"].strip()
                    if book in attribution and chapter in attribution and (verses in attribution):
                        value["text"] = row["new_text_2018"]
                        changed = True
                if row_id in ("018", "019"):
                    if isinstance(text_value, str):
                        old = row["current_text_1987"]
                        if old in text_value:
                            value["text"] = text_value.replace(old, row["new_text_2018"])
                            changed = True
                for child in value.values():
                    walk(child)
            elif isinstance(value, list):
                for child in value:
                    walk(child)

        walk(data)
        if changed:
            file_path.write_text(
                json.dumps(data, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )


if __name__ == "__main__":
    main()
