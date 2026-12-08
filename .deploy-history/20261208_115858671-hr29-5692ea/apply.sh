#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea
if test -f "$d/committed"; then
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 0926cb72dd465b4f987fcdc21901a44e5526f84fc89c705a830e096ab471680e /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/dzveli/gm-hr.js
check 0926cb72dd465b4f987fcdc21901a44e5526f84fc89c705a830e096ab471680e /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js > /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 0926cb72dd465b4f987fcdc21901a44e5526f84fc89c705a830e096ab471680e /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 0926cb72dd465b4f987fcdc21901a44e5526f84fc89c705a830e096ab471680e /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.next public/gm-hr.js
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_115858671-hr29-5692ea' -o /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.http
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/.deploy-history/20261208_115858671-hr29-5692ea/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
