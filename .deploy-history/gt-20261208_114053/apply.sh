#!/bin/sh
# public/gt-admin.js: პინების გასუფთავება აქციების „გამორთულია“ ჩანაწერებს აღარ შლის (ღილაკი თავისით აღარ ირთვება). sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=public/gt-admin.js
OLD=a8fd7cafcae19cfdccae68973379da90f291c667afb7cea6526561e43b13ac49
NEW=9273eee4066995c424ec05abf9726972f5c559f9f4c331643f820576fb0f8352
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check $OLD $F
check $NEW "$D/gt-admin.js.new"
cp -p $F "$D/gt-admin.js.before" && check $OLD "$D/gt-admin.js.before"
cp "$D/gt-admin.js.new" public/.gt-admin.js.tmp
chown --reference=$F public/.gt-admin.js.tmp && chmod --reference=$F public/.gt-admin.js.tmp
mv -f public/.gt-admin.js.tmp $F
check $NEW $F
if command -v curl >/dev/null 2>&1 && curl -fsS -o "$D/web.js" "https://giftoy.chido.ge/gt-admin.js?v=$(date +%s)"; then
  w=$(sha256sum "$D/web.js" | cut -d " " -f1)
  echo "web: $w"
  if [ "$w" != "$NEW" ]; then echo "WEB DIFF"; cat "$D/gt-admin.js.before" > $F; echo ROLLBACK_DONE; exit 1; fi
else
  echo "web: check skipped"
fi
echo GT_OK
echo "ROLLBACK: cat $D/gt-admin.js.before > /opt/giftoy/$F"
