#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node --check app.js
node --check motion.js
node --check data.js
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css motion.css motion.js app.js data.js site/
cp -R assets site/
node build-routes.cjs
echo "Live Notebook static site built"
