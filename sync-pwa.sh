#!/bin/bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DIR/.." && pwd)"

python3 - "$ROOT/Styles.html" "$DIR/styles.css" <<'PY'
import sys, re
txt = open(sys.argv[1], encoding='utf-8').read()
txt = re.sub(r'^\s*<style[^>]*>\s*', '', txt)
txt = re.sub(r'\s*</style>\s*$', '\n', txt)
open(sys.argv[2], 'w', encoding='utf-8').write(txt)
PY

python3 - "$ROOT/Scripts.html" "$DIR/app.js" <<'PY'
import sys, re
txt = open(sys.argv[1], encoding='utf-8').read()
txt = re.sub(r'^\s*<script[^>]*>\s*', '', txt)
txt = re.sub(r'\s*</script>\s*$', '\n', txt)
open(sys.argv[2], 'w', encoding='utf-8').write(txt)
PY

echo "Synced styles.css and app.js from Styles.html & Scripts.html"
