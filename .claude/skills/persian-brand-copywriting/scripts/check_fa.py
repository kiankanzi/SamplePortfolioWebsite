#!/usr/bin/env python3
"""Check the Persian copy of this project against the Persian Brand Copywriting rules.

It catches the mechanical problems (orthography, punctuation, ZWNJ, banned
bureaucratic or cliche wording). Tone and meaning still need a human read.

Usage:
  python3 .claude/skills/persian-brand-copywriting/scripts/check_fa.py            # default files
  python3 .claude/skills/persian-brand-copywriting/scripts/check_fa.py FILE...    # given files
  python3 .claude/skills/persian-brand-copywriting/scripts/check_fa.py --stdin    # one string per line

It reads every "..." string literal and every piece of JSX text that contains
Persian letters. Exit code 1 when something is flagged.
"""
import re
import sys
from pathlib import Path

DEFAULT_FILES = ["lib/content.ts", "components/project-mock.tsx"]

FA = r"؀-ۿ"
HAS_FA = re.compile(f"[{FA}]")
STRINGS = re.compile(r'"((?:[^"\\\n]|\\.)*)"|>([^<>{}\n]+)<')
B = f"(?<![{FA}])"  # Persian-aware word start
E = f"(?![{FA}])"  # Persian-aware word end

# Words that start with «می» but are not the verb prefix.
MI_WORDS = "میز|میزان|میان|میانه|میل|میلیون|میلیارد|میهن|میوه|مینا|میراث|میدان|میخ|میش|میگو"

RULES = [
    ("arabic-letter", re.compile("[يك]"), "ي/ك عربی؛ ی/ک فارسی بنویسید"),
    ("tanween", re.compile("ً"), "تنوین؛ واژه‌ی دیگری بنویسید (کاملاً ← کامل)"),
    ("hamza-ezafe", re.compile("هٔ"), "«ـهٔ»؛ «ـه‌ی» بنویسید"),
    ("exclamation", re.compile("[!！]"), "علامت تعجب؛ لحن آرام و بیانیه‌ای"),
    ("space-before-punct", re.compile(r"\s[،؛؟:.]"), "فاصله پیش از نشانه؛ نشانه به کلمه‌ی قبل می‌چسبد"),
    ("latin-punct", re.compile(f"[{FA}]\\s*[,;?]"), "نشانه‌ی لاتین کنار متن فارسی؛ «،» «؛» «؟»"),
    ("persian-digit", re.compile("[۰-۹]"), "رقم فارسی؛ این پروژه رقم لاتین دارد"),
    ("em-dash", re.compile("[—–]"), "خط تیره‌ی بلند؛ «،» یا جمله‌ی تازه"),
    ("double-space", re.compile(r"(?<=\S)  +(?=\S)"), "دو فاصله پشت هم"),
    ("three-dots", re.compile(r"\.\.\."), "سه نقطه‌ی جدا؛ «…» (یک نویسه)"),
    ("mi-space", re.compile(f"{B}ن?می (?=[{FA}])"), "بعد از «می» نیم‌فاصله لازم است"),
    ("mi-joined", re.compile(f"{B}ن?می(?!{MI_WORDS}{E})(?=[{FA}])"), "«می» چسبیده؛ نیم‌فاصله بگذارید"),
    ("suffix-space", re.compile(f"[{FA}] (ها|های|هایی|هایم|هایت|هایش|هایمان|هایتان|هایشان|تر|ترین){E}"),
     "پسوند جدا نوشته شده؛ با نیم‌فاصله بچسبانید"),
]

BANNED = {
    "اداری": ["می‌باشد", "می باشد", "میباشد", "گردید", "گردد", "نمایید", "نمائید", "بفرمایید",
              "در راستای", "لازم به ذکر", "شایان ذکر", "مجدداً", "مجددا", "صرفاً", "صرفا",
              "کاربر گرامی", "کاربران محترم", "خواهشمند", "لطفاً", "لطفا", "با موفقیت", "به عمل"],
    "کلیشه": ["بی‌نظیر", "بی نظیر", "منحصربه‌فرد", "منحصر به فرد", "در دنیای امروز", "عصر دیجیتال",
              "رقم بزن", "رقم می‌زن", "به دنیا وصل", "بیایید با هم", "تجربه‌ای متفاوت", "همراه شما"],
    "ادعا": ["بهترین", "برترین", "حرفه‌ای‌ترین", "تضمینی", "بی‌رقیب", "شماره یک"],
    "ترجمه‌نما": ["در ذهن دارید", "بنویسید به", "توسعهٔ وب", "توسعه‌ی وب", "توسعه وب"],
    "بازبینی": ["جهت", "خود را", "خودتان را"],
}
BANNED_RE = [
    (kind, word, re.compile(B + re.escape(word).replace("\\ ", "[ ‌]?") + ("" if word.endswith("ن") else E)))
    for kind, words in BANNED.items()
    for word in words
]


def check(text):
    hits = []
    for name, rx, msg in RULES:
        m = rx.search(text)
        if m:
            hits.append((name, msg, m.group(0)))
    for kind, word, rx in BANNED_RE:
        if rx.search(text):
            hits.append((kind, f"«{word}»", word))
    stripped = text.strip()
    if stripped.endswith(".") and len(stripped.split()) <= 5 and stripped.count(".") == 1:
        hits.append(("label-period", "برچسب یا تکه‌ی کوتاه با نقطه تمام شده", "."))
    return hits


def scan_file(path):
    found = 0
    for lineno, line in enumerate(Path(path).read_text(encoding="utf-8").splitlines(), 1):
        for m in STRINGS.finditer(line):
            text = m.group(1) if m.group(1) is not None else m.group(2)
            if not text or not HAS_FA.search(text):
                continue
            for name, msg, frag in check(text):
                found += 1
                print(f"{path}:{lineno}: [{name}] {msg}  ←  {text.strip()[:70]}")
    return found


def main(argv):
    if argv and argv[0] == "--stdin":
        found = 0
        for i, line in enumerate(sys.stdin, 1):
            text = line.rstrip("\n")
            for name, msg, frag in check(text):
                found += 1
                print(f"line {i}: [{name}] {msg}  ←  {text[:70]}")
    else:
        found = sum(scan_file(p) for p in (argv or DEFAULT_FILES))
    print(f"{found} مورد" if found else "مشکلی پیدا نشد")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
