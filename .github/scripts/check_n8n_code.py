#!/usr/bin/env python3
"""Syntax-check the JavaScript inside every n8n Code / Tool Code node.

n8n runs node code inside an async function (top-level `return` and `await`
are allowed), so each snippet is wrapped the same way before `node --check`.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

failures = 0
checked = 0
for wf_path in sorted(Path(".").rglob("*.json")):
    if ".git" in wf_path.parts:
        continue
    try:
        wf = json.loads(wf_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        continue
    if not isinstance(wf, dict) or not isinstance(wf.get("nodes"), list):
        continue
    for node in wf["nodes"]:
        params = node.get("parameters", {})
        code = params.get("jsCode") or params.get("code") or params.get("jsCode2")
        if not isinstance(code, str) or not code.strip():
            continue
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as tmp:
            tmp.write("(async function () {\n" + code + "\n});\n")
        result = subprocess.run(["node", "--check", tmp.name], capture_output=True, text=True)
        checked += 1
        if result.returncode != 0:
            failures += 1
            print(f"FAIL {wf_path} :: {node.get('name')}\n{result.stderr}")

print(f"Checked {checked} n8n code nodes, {failures} failed")
sys.exit(1 if failures else 0)
