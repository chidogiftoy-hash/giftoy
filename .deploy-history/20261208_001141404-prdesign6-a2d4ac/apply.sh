#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac
if test -f "$d/committed"; then
check 4de0ad955ceae77cd79712b2692790f22b21daf73e085a2197fb502ccaf2d8ed /opt/giftoy/public/gm-fix.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 98d0a0d63ee8f6ccb81d8badf168e86a0a37a09ad2e9a7a8cef33418dded1742 /opt/giftoy/public/gm-fix.js || exit 1
mkdir -p "$d/dzveli"
check 4de0ad955ceae77cd79712b2692790f22b21daf73e085a2197fb502ccaf2d8ed /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/dzveli/gm-fix.js
check 98d0a0d63ee8f6ccb81d8badf168e86a0a37a09ad2e9a7a8cef33418dded1742 /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/dzveli/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.next
cat /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js > /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/dzveli/gm-fix.js /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.restore public/gm-fix.js || { echo ROLLBACK_FAILED; exit 2; }
check 98d0a0d63ee8f6ccb81d8badf168e86a0a37a09ad2e9a7a8cef33418dded1742 /opt/giftoy/public/gm-fix.js || exit 1
echo ROLLBACK_OK
}
check 98d0a0d63ee8f6ccb81d8badf168e86a0a37a09ad2e9a7a8cef33418dded1742 /opt/giftoy/public/gm-fix.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.next public/gm-fix.js
check 4de0ad955ceae77cd79712b2692790f22b21daf73e085a2197fb502ccaf2d8ed /opt/giftoy/public/gm-fix.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-fix.js?release=20261208_001141404-prdesign6-a2d4ac' -o /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.http
check 4de0ad955ceae77cd79712b2692790f22b21daf73e085a2197fb502ccaf2d8ed /opt/giftoy/.deploy-history/20261208_001141404-prdesign6-a2d4ac/gm-fix.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
