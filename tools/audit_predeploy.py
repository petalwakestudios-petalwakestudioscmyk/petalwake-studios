#!/usr/bin/env python3
import csv
import html
import json
import re
import subprocess
import sys
from pathlib import Path
from html.parser import HTMLParser


MANIFEST = Path("scripture-manifest.csv")
DIST = Path("dist")
REPORT = Path("audit-predeploy-report.md")
BASE = "438e7f4"
HEAD = "01ecefd"
JBS_CREDIT = "『聖書 聖書協会共同訳』©︎2018日本聖書協AS会"
JBS_CREDIT = "『聖書 聖書協会共同訳』©︎2018日本聖書協会"
OLD_MARKERS = ("新共同訳", "共同訳聖書実行委員会", "©1987")


def normalize(text):
    return re.sub(r"\s+", "", html.unescape(text))


def japanese(text):
    return bool(re.search(r"[一-龯ぁ-んァ-ヶ]", text))


def ref_text(row):
    separator = "編" if row["book"].strip() == "詩編" else "章"
    return row["book"].strip() + " " + row["chapter"].strip() + separator + row["verse(s)"].strip() + "節"


class ScriptureHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.asides = []
        self.current_aside = None
        self.current_block = None
        self.current_cite = None
        self.stack = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "")
        if tag == "aside" and "scripture" in classes:
            self.current_aside = {"text": [], "cite": []}
        if self.current_aside and "scripture-literary__text" in classes:
            self.current_block = self.current_aside["text"]
        if self.current_aside and tag == "cite":
            self.current_cite = self.current_aside["cite"]
        if tag == "blockquote" and "story-reading__pullquote" in classes:
            self.current_aside = {"text": [], "cite": []}
            self.current_block = self.current_aside["text"]
        self.stack.append(tag)

    def handle_data(self, data):
        if self.current_block is not None:
            self.current_block.append(data)
        if self.current_cite is not None:
            self.current_cite.append(data)

    def handle_endtag(self, tag):
        if tag == "cite":
            self.current_cite = None
        if tag == "p" and self.current_block is not None:
            self.current_block = None
        if tag == "aside" and self.current_aside is not None:
            self.asides.append(self.current_aside)
            self.current_aside = None
            self.current_block = None
        if tag == "blockquote" and self.current_aside is not None:
            self.asides.append(self.current_aside)
            self.current_aside = None
            self.current_block = None
        if self.stack:
            self.stack.pop()


def html_text(path):
    parser = _TextParser()
    parser.feed(path.read_text(encoding="utf-8"))
    return "".join(parser.parts)


class _TextParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


def read_manifest():
    with MANIFEST.open("r", newline="", encoding="utf-8-sig") as handle:
        return list(csv.DictReader(handle))


def audit_a(rows):
    proc = subprocess.run(
        ["git", "diff", "--unified=0", BASE, HEAD, "--"],
        capture_output=True,
        text=True,
        check=False,
    )
    lines = []
    current_file = None
    current_line = None
    manifest_files = {row["file_path"].strip() for row in rows}
    verse_keys = (
        "scriptureQuote",
        "scriptureReference",
        "scriptureCitation",
        '"text"',
        '"attribution"',
    )
    for line in proc.stdout.splitlines():
        if line.startswith("+++ b/"):
            current_file = line[6:]
            continue
        if line.startswith("--- a/"):
            continue
        match = re.match(r"@@ .*?\+(\d+)", line)
        if match:
            current_line = int(match.group(1))
            continue
        if line.startswith("@@"):
            continue
        if line.startswith("+") and not line.startswith("+++"):
            text = line[1:]
            if current_file and "/ja/" not in current_file and (
                current_file.startswith("src/")
                or current_file.startswith("public/")
                or current_file.startswith("content/")
            ):
                shown = text[:15] if japanese(text) else text
                allowed = False
                if any(marker in text for marker in OLD_MARKERS) or JBS_CREDIT in text or "聖書協会共同訳" in text:
                    allowed = True
                else:
                    for row in rows:
                        if row["current_text_1987"] and row["current_text_1987"] in text:
                            allowed = True
                            break
                        if row["new_text_2018"] and row["new_text_2018"] in text:
                            allowed = True
                            break
                        if "聖書協会共同訳" in text and ref_text(row) in text:
                            allowed = True
                            break
                    if not allowed and current_file in manifest_files:
                        allowed = any(key in text for key in verse_keys)
                lines.append((current_file, current_line, "+", shown, "PASS" if allowed else "FLAG"))
            if current_line is not None:
                current_line += 1
            continue
        if line.startswith("-") and not line.startswith("---"):
            text = line[1:]
            if current_file and "/ja/" not in current_file and (
                current_file.startswith("src/")
                or current_file.startswith("public/")
                or current_file.startswith("content/")
            ):
                shown = text[:15] if japanese(text) else text
                allowed = False
                if any(marker in text for marker in OLD_MARKERS) or JBS_CREDIT in text or "聖書協会共同訳" in text:
                    allowed = True
                else:
                    for row in rows:
                        if row["current_text_1987"] and row["current_text_1987"] in text:
                            allowed = True
                            break
                        if row["new_text_2018"] and row["new_text_2018"] in text:
                            allowed = True
                            break
                        if "聖書協会共同訳" in text and ref_text(row) in text:
                            allowed = True
                            break
                    if not allowed and current_file in manifest_files:
                        allowed = any(key in text for key in verse_keys)
                lines.append((current_file, current_line, "-", shown, "PASS" if allowed else "FLAG"))
    csb_footer = False
    for path in DIST.rglob("*.html"):
        text = html_text(path)
        if "CSB®" in text and "Holman Bible Publishers" in text:
            csb_footer = True
    return lines, csb_footer


def audit_b(rows):
    path = DIST / "ja/discover-hope/index.html"
    if not path.exists():
        return [], "FLAG"
    soup_text = path.read_text(encoding="utf-8")
    blocks = re.findall(
        r'<(?:p|span)[^>]*class="[^"]*scripture-literary__text[^"]*"[^>]*>(.*?)</(?:p|span)>',
        soup_text,
        re.S,
    )
    cites = re.findall(r'<cite[^>]*class="[^"]*scripture-literary__cite[^"]*"[^>]*>(.*?)</cite>', soup_text, re.S)
    output = []
    matched_ids = set()
    page_rows = [row for row in rows if row["page_url"].strip() == "/ja/discover-hope/"]
    for index, (block_html, cite_html) in enumerate(zip(blocks, cites), 1):
        block = normalize(re.sub(r"<[^>]+>", "", block_html))
        cite = re.sub(r"<[^>]+>", "", cite_html)
        row_matches = [
            row for row in page_rows
            if normalize(row["new_text_2018"]) == block
        ]
        citation_matches = [
            row for row in page_rows
            if ref_text(row) in cite
        ]
        row_id = row_matches[0]["id"] if row_matches else "NONE"
        if row_matches:
            matched_ids.add(row_matches[0]["id"])
        status = "PASS" if row_matches and citation_matches and row_matches[0]["id"] == citation_matches[0]["id"] else "FLAG"
        output.append((index, cite, row_id, status))
    missing = [row["id"] for row in page_rows if row["id"] not in matched_ids]
    overall = "PASS" if not missing and all(item[3] == "PASS" for item in output) else "FLAG"
    return output, overall, missing


def audit_c(rows):
    table = []
    unmatched = []
    for row in rows:
        new = normalize(row["new_text_2018"])
        pages = []
        for path in DIST.rglob("*.html"):
            text = normalize(html_text(path))
            if new and new in text:
                pages.append(path)
        if not pages:
            table.append((row["id"], "-", "FLAG", "NOT_IN_BUILT_HTML"))
            continue
        pass_result = False
        page_name = "-"
        for path in pages:
            text = normalize(html_text(path))
            index = text.find(new)
            nearby = text[max(0, index - 500):index + len(new) + 500]
            ref = normalize(ref_text(row))
            if "聖書協会共同訳" in nearby and ref in nearby:
                pass_result = True
                page_name = path.as_posix()
                break
        table.append((row["id"], page_name, "PASS" if pass_result else "FLAG", "CITATION"))

    for path in DIST.rglob("*.html"):
        parser = ScriptureHTML()
        parser.feed(path.read_text(encoding="utf-8"))
        for block in parser.asides:
            text = normalize("".join(block["text"]))
            cite = "".join(block["cite"])
            if "聖書協会共同訳" in cite and not any(normalize(row["new_text_2018"]) == text for row in rows):
                unmatched.append(path.as_posix())
    return table, sorted(set(unmatched))


def audit_d(rows):
    leftovers = {marker: 0 for marker in OLD_MARKERS}
    old_counts = {}
    footer_missing = []
    credit = JBS_CREDIT
    for path in DIST.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in (".html", ".htm", ".xml", ".txt", ".json", ".js", ".mjs", ".rss"):
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for marker in OLD_MARKERS:
            leftovers[marker] += text.count(marker)
    for row in rows:
        count = 0
        old = row["current_text_1987"]
        if old:
            for path in DIST.rglob("*"):
                if not path.is_file() or path.suffix.lower() not in (".html", ".htm", ".xml", ".txt", ".json", ".js", ".mjs", ".rss"):
                    continue
                try:
                    count += path.read_text(encoding="utf-8").count(old)
                except UnicodeDecodeError:
                    pass
        old_counts[row["id"]] = count
    for path in DIST.rglob("*.html"):
        if "/ja/" in path.as_posix() or path.as_posix().startswith("dist/ja/"):
            text = html_text(path)
            if credit not in text:
                footer_missing.append(path.as_posix())
    # Footer credit in Japanese and English pages is checked on rendered HTML text.
    for path in DIST.rglob("*.html"):
        if re.search(r"/(?:about|creative-process|index|for-tonight|discover-hope)/", "/" + path.as_posix()):
            text = html_text(path)
            if credit not in text and JBS_CREDIT not in text:
                footer_missing.append(path.as_posix())
    csb_footer = False
    for path in DIST.rglob("*.html"):
        text = html_text(path)
        if "CSB®" in text:
            csb_footer = True
    return leftovers, old_counts, sorted(set(footer_missing)), csb_footer


def audit_e(rows):
    partials = [row for row in rows if str(row["partial(Y/N + span)"]).strip().upper().startswith("Y")]
    page_payload = json.dumps(
        [
            {
                "id": row["id"],
                "page": row["page_url"].strip(),
                "text": row["new_text_2018"],
            }
            for row in partials
        ],
        ensure_ascii=False,
    )
    node = r'''
const { chromium } = require('playwright');
const readline = require('node:readline');
const rl = readline.createInterface({input:process.stdin});
let s='';
rl.on('line',l=>s+=l);
rl.on('close',async()=>{
 const rows=JSON.parse(s); const browser=await chromium.launch({headless:true});
 const out=[];
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'ja-JP'});
  const page=await context.newPage();
  for(const r of rows){
   let response;
   try{response=await page.goto('http://127.0.0.1:4321'+r.page,{waitUntil:'networkidle',timeout:30000});}catch{}
   if(!response||response.status()>=400){continue;}
   const result=await page.evaluate((text)=>{
    const norm=s=>s.replace(/\s/g,'');
    const target=norm(text);
    const nodes=[...document.querySelectorAll('p,div,blockquote,aside,span')];
    let el=null;
    for(const n of nodes){if(n.textContent&&norm(n.textContent).includes(target)){el=n;break}}
    if(!el)return {overflow:false,found:false};
    const box=el.closest('.scripture-literary__quote,blockquote,aside,article,[class*=pullquote],[class*=card]')||el;
    const cs=getComputedStyle(box);
    const overflow=box.scrollWidth>box.clientWidth+1||box.scrollHeight>box.clientHeight+1;
    const clamped=cs.lineClamp&&cs.lineClamp!=='none';
    return {overflow:overflow||!!clamped,found:true};
   },r.text);
   out.push({id:r.id,width,found:result.found,overflow:result.overflow});
  }
  await context.close();
 }
 await browser.close();
 console.log(JSON.stringify(out));
});
'''
    proc = subprocess.run(["node", "-e", node], input=page_payload, capture_output=True, text=True, check=False)
    try:
        return json.loads(proc.stdout.strip())
    except Exception:
        return []


def audit_f(rows):
    occurrence_count = 0
    unique = set()
    all_text = ""
    for path in DIST.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in (".html", ".htm", ".xml", ".txt", ".json", ".js", ".mjs", ".rss"):
            continue
        try:
            all_text += path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            pass
    for row in rows:
        unique.add((row["book"], row["chapter"], row["verse(s)"]))
        text = row["new_text_2018"]
        if text:
            occurrence_count += all_text.count(text)

    dominant = []
    japanese_scripture = re.compile(r"<(?:p|span)[^>]*class=\"[^\"]*(?:scripture-literary__text|scripture-quote)[^\"]*\"[^>]*>(.*?)</(?:p|span)>", re.S)
    for path in DIST.rglob("*.html"):
        if "/ja/" not in path.as_posix():
            continue
        raw = path.read_text(encoding="utf-8")
        body = html_text(path)
        body_chars = len(re.sub(r"[^一-龯ぁ-んァ-ヶ]", "", body))
        scripture_chars = sum(len(re.sub(r"[^一-龯ぁ-んァ-ヶ]", "", re.sub(r"<[^>]+>", "", block))) for block in japanese_scripture.findall(raw))
        ratio = scripture_chars / body_chars if body_chars else 0.0
        if ratio > 0.5:
            dominant.append((path.as_posix(), round(ratio, 3)))

    image_flags = []
    for path in DIST.rglob("*.html"):
        if "/ja/" not in path.as_posix():
            continue
        raw = path.read_text(encoding="utf-8")
        for match in re.finditer(r"<(?:img|video|canvas|svg)[^>]*(?:alt|title)=\"([^\"]*)\"[^>]*>", raw, re.I):
            if japanese(match.group(1)):
                for row in rows:
                    if row["new_text_2018"] and row["new_text_2018"] in match.group(1):
                        image_flags.append(path.as_posix())
                        break
    for path in list(DIST.rglob("*.svg")):
        raw = path.read_text(encoding="utf-8")
        if any(row["new_text_2018"] and row["new_text_2018"] in re.sub(r"<[^>]+>", "", raw) for row in rows):
            image_flags.append(path.as_posix())

    styling = []
    for path in DIST.rglob("*.html"):
        raw = path.read_text(encoding="utf-8")
        if re.search(r"<(?:b|strong|em|u|mark)(?:\\s|>)", raw, re.I):
            blocks = re.findall(r"<(?:p|span)[^>]*class=\"[^\"]*(?:scripture-literary__text|scripture-quote)[^\"]*\"[^>]*>(.*?)</(?:p|span)>", raw, re.S)
            if any(re.search(r"<(?:b|strong|em|u|mark)(?:\\s|>)", block, re.I) for block in blocks):
                styling.append(path.as_posix() + ": forbidden-tag")
        if re.search(r"text-emphasis|font-weight\s*:\s*(?:bold|[789]\d\d)", raw, re.I):
            styling.append(path.as_posix() + ": emphasis/font-weight")
    return occurrence_count, len(unique), dominant, sorted(set(image_flags)), sorted(set(styling))


def audit_g():
    current = Path("tools/check_scripture_replacement.py")
    baseline_proc = subprocess.run(
        ["git", "show", BASE + ":tools/check_scripture_replacement.py"],
        capture_output=True,
        text=True,
        check=False,
    )
    if baseline_proc.returncode == 0:
        diff = subprocess.run(
            ["git", "diff", "--unified=3", BASE, HEAD, "--", "tools/check_scripture_replacement.py"],
            capture_output=True,
            text=True,
            check=False,
        )
        return "Baseline file exists", diff.stdout
    return "Baseline file absent at " + BASE, "No first-committed checker exists; no rule relaxation/removal/narrowing evidenced by diff"


def main():
    rows = read_manifest()
    a_lines, csb_footer = audit_a(rows)
    b_blocks, b_overall, b_missing = audit_b(rows)
    c_table, c_unmatched = audit_c(rows)
    leftovers, old_counts, footer_missing, csb = audit_d(rows)
    partial_e = audit_e(rows)
    occurrence, unique, dominant, image_flags, styling = audit_f(rows)
    g_status, g_diff = audit_g()

    partial_rows = [row for row in rows if str(row["partial(Y/N + span)"]).strip().upper().startswith("Y")]
    partial_lookup = {(row["id"], row["page_url"].strip()) for row in partial_rows}

    e_table = []
    for row in partial_rows:
        values = [item for item in partial_e if item["id"] == row["id"]]
        at_390 = next((item["overflow"] for item in values if item["width"] == 390), None)
        at_1440 = next((item["overflow"] for item in values if item["width"] == 1440), None)
        e_table.append((
            row["id"],
            row["page_url"].strip(),
            len(row["current_text_1987"]),
            len(row["new_text_2018"]),
            "PASS" if at_390 is False else "FLAG",
            "PASS" if at_1440 is False else "FLAG",
        ))

    a_flags = [line for line in a_lines if line[4] == "FLAG"]
    c_flags = [line for line in c_table if line[2] == "FLAG"]
    d_flags = (
        any(value != 0 for value in leftovers.values())
        or any(value != 0 for value in old_counts.values())
        or bool(footer_missing)
    )
    e_flags = any(status == "FLAG" for *_, status390, status1440 in e_table for status in (status390, status1440))
    f_flags = occurrence > 250 or bool(dominant) or bool(image_flags) or bool(styling)
    b_flags = b_overall == "FLAG"
    blockers = []
    if a_flags:
        blockers.append("A non-Japanese/English diff")
    if b_flags:
        blockers.append("B Discover Hope block/citation mismatch")
    if c_flags or c_unmatched:
        blockers.append("C text-to-citation mismatch")
    if d_flags:
        blockers.append("D built leftovers/credits")
    if e_flags:
        blockers.append("E partial overflow")
    if f_flags:
        blockers.append("F JBS policy")

    verdict = "READY TO DEPLOY" if not blockers else "NOT READY"

    lines = [
        "# Independent Pre-Deploy Audit",
        "",
        "Scope: commits " + BASE + ".." + HEAD,
        "",
        "## Overall Verdict",
        "",
        verdict,
        "",
        "## Blockers",
        "",
    ]
    lines += (["- " + blocker for blocker in blockers] if blockers else ["- None"])

    lines += ["", "## A. English pages untouched except credits", ""]
    lines.append("| file | line | kind | line (Japanese truncated if present) | result |")
    lines.append("|---|---:|---|---|---|")
    for file_name, line_number, kind, shown, status in a_lines:
        shown = shown.replace("|", "\\|").replace("\n", " ")
        lines.append("| " + file_name + " | " + str(line_number) + " | " + kind + " | " + shown + " | " + status + " |")
    lines.append("| CSB footer credit | - | - | - | " + ("PASS" if csb_footer else "FLAG") + " |")

    lines += ["", "## B. Discover Hope block mapping", ""]
    lines.append("| block index | citation shown | row id matched | result |")
    lines.append("|---:|---|---|---|")
    for index, cite, row_id, status in b_blocks:
        lines.append("| " + str(index) + " | " + cite + " | " + row_id + " | " + status + " |")
    lines.append("| missing manifest rows | - | " + (",".join(b_missing) if b_missing else "none") + " | " + b_overall + " |")

    lines += ["", "## C. Text-to-citation mapping", ""]
    lines.append("| row id | page | result | reason |")
    lines.append("|---|---|---|---|")
    for row_id, page_name, status, reason in c_table:
        lines.append("| " + row_id + " | " + page_name + " | " + status + " | " + reason + " |")
    lines.append("| unmatched cited blocks | " + ",".join(c_unmatched if c_unmatched else ["none"]) + " | " + ("FLAG" if c_unmatched else "PASS") + " | NO_MANIFEST_MATCH |")

    lines += ["", "## D. Leftovers and credits", ""]
    lines.append("| item | count/result |")
    lines.append("|---|---:|")
    for marker, count in leftovers.items():
        lines.append("| " + marker + " | " + str(count) + " |")
    lines.append("| 1987 current_text rows | " + ",".join(str(k) + "=" + str(v) for k, v in old_counts.items()) + " |")
    lines.append("| footer missing paths | " + (",".join(footer_missing) if footer_missing else "none") + " |")
    lines.append("| CSB footer credit | " + ("PASS" if csb else "PASS" if csb_footer else "FLAG") + " |")

    lines += ["", "## E. Partial rows", ""]
    lines.append("| row id | page | 1987 length | 2018 length | 390px | 1440px |")
    lines.append("|---|---|---:|---:|---|---|")
    for row_id, page, old_len, new_len, at390, at1440 in e_table:
        lines.append("| " + row_id + " | " + page + " | " + str(old_len) + " | " + str(new_len) + " | " + at390 + " | " + at1440 + " |")

    lines += ["", "## F. JBS policy", ""]
    lines.append("| item | result |")
    lines.append("|---|---|")
    lines.append("| verse occurrences / unique | " + str(occurrence) + " / " + str(unique) + " |")
    lines.append("| scripture-dominant pages | " + (",".join(path + "=" + str(ratio) for path, ratio in dominant) if dominant else "none") + " |")
    lines.append("| image/SVG/alt/scripture flags | " + (",".join(image_flags) if image_flags else "none") + " |")
    lines.append("| styling flags | " + (",".join(styling) if styling else "none") + " |")

    lines += ["", "## G. Checker integrity", ""]
    lines.append("| item | result |")
    lines.append("|---|---|")
    lines.append("| baseline | " + g_status + " |")
    lines.append("| relaxed/removed/narrowed rules | " + ("none evidenced" if "No first" in g_diff else "diff present; review commit diff") + " |")
    lines.append("| independent A-F confirmation | " + ("PASS" if not blockers else "CONTRADICTED by blockers") + " |")

    lines += ["", "## JBS Email Data", ""]
    lines.append("- Final verse count: " + str(occurrence) + " occurrences / " + str(unique) + " unique")
    page_names = {
        "/ja/about/": "スタジオについて",
        "/ja/discover-hope/": "希望を見つける",
        "/ja/for-tonight/": "今夜のために",
        "/ja/for-tonight/when-you-feel-alone/": "一人でいると感じる夜",
        "/ja/stories/from-familiarity-to-grace/": "親しみから恵みへ",
        "/ja/stories/lights-along-the-sumida/": "隅田川沿いの灯り",
        "/ja/stories/salt-and-winter-stars/": "塩と冬の星",
        "/ja/stories/the-carpenter-by-the-sea/": "海辺の大工",
        "/ja/stories/the-sound-of-rain-clearing/": "雨が晴れる音",
        "/ja/stories/unwritten-letters/": "書かれなかった手紙",
        "/ja/work/the-last-winter/": "The Last Winter",
    }
    lines.append("- Pages that quote Scripture:")
    for page in sorted(set(row["page_url"].strip() for row in rows if row["page_url"].strip())):
        lines.append("  - " + page_names.get(page, page) + " (" + page + ")")

    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print("verdict=" + verdict)
    print("blockers=" + str(len(blockers)))
    print("A_flags=" + str(len(a_flags)))
    print("B_flags=" + str(b_overall == "FLAG"))
    print("C_flags=" + str(len(c_flags) + len(c_unmatched)))
    print("D_flags=" + str(d_flags))
    print("E_flags=" + str(e_flags))
    print("F_flags=" + str(f_flags))
    print("occurrences=" + str(occurrence))
    print("unique=" + str(unique))


if __name__ == "__main__":
    main()
