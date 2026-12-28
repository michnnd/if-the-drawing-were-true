#!/bin/bash
# Everything, in under a minute: syntax, physics, both screen sizes.
cd "$(dirname "$0")/.."; for f in js/*.js; do node --check "$f" || exit 1; done
node tests/model.test.mjs > shots/model.log || { cat shots/model.log; exit 1; }
node tests/hand.mjs || exit 1
node tests/odd.mjs || exit 1
timeout 60 node tests/ui.mjs || exit 1; bash tests/sheets.sh; echo checked
