#!/bin/sh
# Runs the browser test suite in headless Chrome and prints failures.
# Usage: sh tests/run.sh
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT=tests/.page.html
# Build a copy of the page that starts from a clean slate and runs the harness.
sed -e 's|<head>|<head><base href="../"><script>localStorage.clear();</script>|' \
    -e 's|</body>|<script src="tests/harness-wrap.js"></script></body>|' index.html > "$OUT"
printf '{\n%s\n}\n' "$(cat tests/harness.js)" > tests/harness-wrap.js
"$CHROME" --headless=new --disable-gpu --window-size=1400,1000 --virtual-time-budget=90000 \
  --dump-dom "file://$PWD/$OUT" 2>/dev/null \
| python3 -c "import sys,re,html;d=sys.stdin.read();m=re.search(r'<pre id=\"testlog\">(.*?)</pre>',d,re.S);t=html.unescape(m.group(1)) if m else 'NO LOG (page crashed?)';print('\n'.join(l for l in t.split('\n') if not l.startswith('PASS')));print(t.count('PASS'),'passed')"
rm -f "$OUT" tests/harness-wrap.js
