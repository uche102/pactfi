#!/usr/bin/env python3
"""Check relative markdown links resolve inside the repository."""
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
skip = {".git", "node_modules", ".next", "dist", "target"}
link_re = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
broken = []

for md in root.rglob("*.md"):
    if any(part in skip for part in md.relative_to(root).parts):
        continue
    text = md.read_text(encoding="utf-8")
    for target in link_re.findall(text):
        if target.startswith(("http://", "https://", "mailto:", "#")):
            continue
        clean = target.split("#")[0]
        if not clean:
            continue
        resolved = (md.parent / clean).resolve()
        if not resolved.exists():
            broken.append(f"{md.relative_to(root)}: {target}")

if broken:
    print("Broken relative links:")
    print("\n".join(broken))
    sys.exit(1)
print("Relative markdown links: all resolve")
