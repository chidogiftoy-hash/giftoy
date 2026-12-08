#!/bin/sh
# public/gm-shot.js (ახალი ფაილი): html2canvas-pro 2.6.6 (MIT) — გვერდის სურათი „პრობლემის დაფიქსირებისთვის“. sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=public/gm-shot.js
NEW=a2d114af5969b566514922097959564a84aabc4fbec2012b78286167737a319d
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check $NEW "$D/gm-shot.js.new"
if [ -e $F ]; then
  if check $NEW $F; then echo "SHOT_OK (already there)"; exit 0; fi
  echo "EXISTS DIFF"; exit 1
fi
cp "$D/gm-shot.js.new" public/.gm-shot.js.tmp
chown --reference=public/gm-hr.js public/.gm-shot.js.tmp && chmod --reference=public/gm-hr.js public/.gm-shot.js.tmp
mv -f public/.gm-shot.js.tmp $F
check $NEW $F
if command -v curl >/dev/null 2>&1 && curl -fsS -o "$D/web.js" "https://giftoy.chido.ge/gm-shot.js?v=$(date +%s)"; then
  w=$(sha256sum "$D/web.js" | cut -d " " -f1)
  echo "web: $w"
  if [ "$w" != "$NEW" ]; then echo "WEB DIFF"; rm -f $F; echo ROLLBACK_DONE; exit 1; fi
else
  echo "web: check skipped"
fi
echo SHOT_OK
echo "ROLLBACK: rm /opt/giftoy/$F"
