#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node --check app.js
node --check data.js
node --input-type=module --check < avatar.js
node --input-type=module --check < avatar-preview.js
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css app.js data.js avatar.js avatar-preview.html avatar-preview.css avatar-preview.js site/
cp -R assets site/
node build-routes.cjs
echo "Live Notebook static site built"
