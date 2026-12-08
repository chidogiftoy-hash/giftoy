#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f
if test -f "$d/committed"; then
check e47b510727100ee9814b292bb33f035b6beaf0eef5eea2d45c81b8c7715e2e29 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 7439d2e44ca1f69153e5b1246dbf982fa5b1ef35bbb175d491d7eac061770132 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check e47b510727100ee9814b292bb33f035b6beaf0eef5eea2d45c81b8c7715e2e29 /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/dzveli/gm-hr.js
check 7439d2e44ca1f69153e5b1246dbf982fa5b1ef35bbb175d491d7eac061770132 /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js > /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 7439d2e44ca1f69153e5b1246dbf982fa5b1ef35bbb175d491d7eac061770132 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 7439d2e44ca1f69153e5b1246dbf982fa5b1ef35bbb175d491d7eac061770132 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.next public/gm-hr.js
check e47b510727100ee9814b292bb33f035b6beaf0eef5eea2d45c81b8c7715e2e29 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261207_215450298-tiles8-a9693f' -o /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.http
check e47b510727100ee9814b292bb33f035b6beaf0eef5eea2d45c81b8c7715e2e29 /opt/giftoy/.deploy-history/20261207_215450298-tiles8-a9693f/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
