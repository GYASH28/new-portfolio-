#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
archive="$(mktemp)"
trap 'rm -f "$archive"' EXIT
for i in $(seq -w 0 40); do
  part=$(printf 'release/part-%03d.bin' "$((10#$i))")
  test -f "$part"
  cat "$part" >> "$archive"
done
echo "1332d5364aebaa80f9f768e56c583b502e67b7ced62f0e568f880e7e5a99e7f6  $archive" | sha256sum -c -
unzip -tq "$archive"
unzip -oq "$archive"
cat patches/craft.css >> site/edition.css
cp patches/edition.js site/edition.js
cp patches/thread.css site/thread.css
cp patches/thread.js site/thread.js
node patches/thread-build.cjs
cp patches/film.css site/film.css
cp patches/film.js site/film.js
node patches/film-build.cjs
cp patches/cinema.css site/cinema.css
cp patches/cinema.js site/cinema.js
node patches/cinema-build.cjs
node --check site/cinema.js
node patches/scroll-test.cjs
node --check site/film.js
node --check site/assets/index-BekN8nMw.js
node --check site/assets/editorial-BU3ZZ0iK.js
node --check site/edition.js
node --check site/thread.js
test "$(find site -name index.html | wc -l)" -eq 13
echo "Illustrated project thread and responsive motion patch built."
