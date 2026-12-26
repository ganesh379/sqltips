#!/bin/sh
# Rebuilds everything in the right order. Run after any change to the css, js, lessons or posts.
cd "$(dirname "$0")/.." || exit 1
set -e
python _tools/build_search_index.py
node _tools/build_learn.mjs
node _tools/build_lists.mjs
python _tools/mobile_fix.py
python _tools/seo_ready.py
node _tools/build_assets.mjs
node _tools/build_lists.mjs
python _tools/seo_verify.py | tail -1
