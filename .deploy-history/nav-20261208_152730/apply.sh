#!/bin/sh
# გვერდითი მენიუ (public/gm-nav.js): HR-ის ადმინს — პუნქტი „პრობლემები“ (gm-hr.js-ის გვერდი gmbugs). sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=public/gm-nav.js
OLD=4acf604c9c1d7bc409d809bfe75550179a898ecc28d57801933747474874afe8
NEW=0ef248d489829833d2fc3c10e29c7ca52502a174c1ea4a65787563cb9797b967
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check $OLD $F
check $NEW "$D/gm-nav.js.new"
cp -p $F "$D/gm-nav.js.before" && check $OLD "$D/gm-nav.js.before"
cp "$D/gm-nav.js.new" public/.gm-nav.js.tmp
chown --reference=$F public/.gm-nav.js.tmp && chmod --reference=$F public/.gm-nav.js.tmp
mv -f public/.gm-nav.js.tmp $F
check $NEW $F
if command -v curl >/dev/null 2>&1 && curl -fsS -o "$D/web.js" "https://giftoy.chido.ge/gm-nav.js?v=$(date +%s)"; then
  w=$(sha256sum "$D/web.js" | cut -d " " -f1)
  echo "web: $w"
  if [ "$w" != "$NEW" ]; then echo "WEB DIFF"; cat "$D/gm-nav.js.before" > $F; echo ROLLBACK_DONE; exit 1; fi
else
  echo "web: check skipped"
fi
echo NAV_OK
echo "ROLLBACK: cat $D/gm-nav.js.before > /opt/giftoy/$F"
