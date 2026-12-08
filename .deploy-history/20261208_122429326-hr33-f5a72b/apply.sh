#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b
if test -f "$d/committed"; then
check ed2a4d6c00dd75f4b8ac2837a131b833b9229c8b6be1f79015fa9587a50126f3 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check f2ad8fd47cd94f74c144e6148604a5b04cc3db219cb7f356fcdcead6ce150f51 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check ed2a4d6c00dd75f4b8ac2837a131b833b9229c8b6be1f79015fa9587a50126f3 /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/dzveli/gm-hr.js
check f2ad8fd47cd94f74c144e6148604a5b04cc3db219cb7f356fcdcead6ce150f51 /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js > /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check f2ad8fd47cd94f74c144e6148604a5b04cc3db219cb7f356fcdcead6ce150f51 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check f2ad8fd47cd94f74c144e6148604a5b04cc3db219cb7f356fcdcead6ce150f51 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.next public/gm-hr.js
check ed2a4d6c00dd75f4b8ac2837a131b833b9229c8b6be1f79015fa9587a50126f3 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_122429326-hr33-f5a72b' -o /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.http
check ed2a4d6c00dd75f4b8ac2837a131b833b9229c8b6be1f79015fa9587a50126f3 /opt/giftoy/.deploy-history/20261208_122429326-hr33-f5a72b/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
