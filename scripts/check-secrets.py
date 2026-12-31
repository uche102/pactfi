#!/usr/bin/env python3
"""Lightweight pre-CI secret pattern check. Complements GitHub secret scanning."""
import pathlib
import re
import sys

PATTERNS = [
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("Stellar secret seed", re.compile(r"\bS[A-Z2-7]{55}\b")),
    ("AWS access key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("GitHub token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{30,}\b")),
    ("Assigned credential", re.compile(r"(?i)(SUPABASE_SERVICE_ROLE_KEY|INVITE_SIGNING_SECRET)\s*=\s*[^$\s'\"]{12,}")),
]

SKIP = {".git", "node_modules", ".next", "dist", "target", "pnpm-lock.yaml"}
root = pathlib.Path(__file__).resolve().parent.parent
findings = []

for path in root.rglob("*"):
    if not path.is_file() or any(part in SKIP for part in path.relative_to(root).parts):
        continue
    try:
        text = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue
    for lineno, line in enumerate(text.splitlines(), 1):
        for name, pattern in PATTERNS:
            if pattern.search(line) and "example" not in path.name.lower():
                findings.append(f"{path.relative_to(root)}:{lineno}: {name}")

if findings:
    print("Potential secrets detected:")
    print("\n".join(findings))
    sys.exit(1)
print("Secret pattern check: no matches")
