#!/bin/sh
# Rebuild every generated file and run every test, in dependency order.
#   ./check.sh            build and test
#   ./check.sh --clean    also fail if the rebuild changed any tracked file
#   SKIP_BROWSER=1 ./check.sh   skip the Chrome tests
set -eu
cd "$(dirname "$0")"
py() { uv run -q --no-project --with 'numpy>=1.26' --with 'markdown-it-py==4.4.0' python -B "$@"; }
echo '== build';      py first-experiment/build.py
                      py math/build.py
                      py math/companions.py
                      py math/side.py
echo '== reader';     node math/test.js
echo '== side tutorials'; for t in speculative kv-cache sae; do node $t/test.js; done
echo '== answers';    py math/verify.py
echo '== model';      py -m unittest discover -q -s first-experiment
if [ "${SKIP_BROWSER:-}" != 1 ]; then
  echo '== browser';  node math/test_browser.js
fi
if [ "${1:-}" = --clean ]; then
  echo '== generated files match the commit'
  git diff --exit-code --stat || { echo 'Rebuilt files differ. Run ./check.sh and commit the result.'; exit 1; }
fi
echo 'All checks passed.'
