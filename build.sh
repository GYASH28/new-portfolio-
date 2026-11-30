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
echo "1539598350b28225c35003680565bc25d5c37aab207a7107cf04d98154de9d33  patches/direction-v9.zip" | sha256sum -c -
direction_dir="$(mktemp -d)"
trap 'rm -f "$archive"; rm -rf "$direction_dir"' EXIT
unzip -tq patches/direction-v9.zip
unzip -oq patches/direction-v9.zip -d "$direction_dir"
node "$direction_dir/upgrade.cjs" site
cat "$direction_dir/direction.css" >> site/cinema.css
node patches/cinema-build.cjs
echo "V9 graphic title film and uncropped project reveals applied."
node --check site/cinema.js
node patches/scroll-test.cjs
echo "d99fdbe6d48eb90255512ae3a24ed5247a32f54afc461fc296333f51d0a07265  patches/hangar-v10.zip" | sha256sum -c -
unzip -tq patches/hangar-v10.zip
unzip -oq patches/hangar-v10.zip -d "$direction_dir"
node "$direction_dir/hangar-build.cjs" site
node --check site/hangar.js
test "$(grep -o 'data-bay="[0-6]"' site/index.html | wc -l)" -eq 7
if grep -q 'src="/cinema.js' site/index.html; then echo "Superseded reel engine still loaded"; exit 1; fi
echo "Hangar project film: seven illustrated bays and original captures verified."
node --check site/film.js
node --check site/assets/index-BekN8nMw.js
node --check site/assets/editorial-BU3ZZ0iK.js
node --check site/edition.js
node --check site/thread.js
echo "31985a567d692a3f4f906a2e4d48a00333135d4d4aa1e470e9b17b501c20723d  patches/agency-v11.zip" | sha256sum -c -
unzip -tq patches/agency-v11.zip
unzip -oq patches/agency-v11.zip -d "$direction_dir"
node "$direction_dir/agency-build.cjs" site
node --check site/agency.js
echo "90960b38e34c175f6c9af0b36599dfc5ada9e5c821b3ba01a6ff758eb9f5ef08  patches/atelier-v12.zip" | sha256sum -c -
unzip -tq patches/atelier-v12.zip
unzip -oq patches/atelier-v12.zip -d "$direction_dir"
node "$direction_dir/atelier-build.cjs" site
node --check site/atelier.js
test -s site/atelier.css
test -s site/atelier-mark.svg
test "$(grep -o 'data-bay="[0-6]"' site/index.html | wc -l)" -eq 7
test "$(find site -name index.html | wc -l)" -eq 14
test -s site/404.html
test -s site/content/proof.json
test -s site/sitemap.xml
test -s site/robots.txt
echo "Agency V11: fourteen original/new index routes and 404, proof and SEO assets verified."
echo "Illustrated project thread and responsive motion patch built."
