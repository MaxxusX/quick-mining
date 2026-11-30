#!/bin/bash
set -euo pipefail
shopt -s failglob
IFS=''
LC_ALL=C

echo 'packing minified versions...'

cd dist/build/

# minify manifest.json and put it in bp-min/
jq -c '.' < quick-mining-addon-bp/manifest.json > ../bp-min/manifest.json
cp pack_icon.png ../bp-min/
cp LICENSE ../bp-min/

mkdir rp-min
cp -R quick-mining-addon-rp/ rp-min/
rm rp-min/manifest.json
jq -c '.' < quick-mining-addon-rp/manifest.json > ../rp-min/manifest.json
