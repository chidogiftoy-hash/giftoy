#!/bin/sh
# გვერდითი მენიუ (public/gm-nav.js): HR-ის გვერდზე ძველი gm-hr.js-ის ამოცნობა და ერთხელ განახლება. sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=public/gm-nav.js
OLD=ac29c454aac7fbfa8f1a702ef2d6c4bc5a0a5c0d28094616130220772eafffe4
NEW=8223f7dc2bc3d7809cc40f1da1bbaceb4353cdce46177ddd6476de0bd00cc3ef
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
