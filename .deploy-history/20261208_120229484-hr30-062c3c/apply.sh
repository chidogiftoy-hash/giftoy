#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c
if test -f "$d/committed"; then
check a1116fa8ac6b339f4a063fef2270771554aa09d1e0b257b41f7551eb13ed312f /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check a1116fa8ac6b339f4a063fef2270771554aa09d1e0b257b41f7551eb13ed312f /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/dzveli/gm-hr.js
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js > /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 8028e97cc2c9ae112119ba093d5e74a095d23428aec0f83ffe5049cc64fe3613 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.next public/gm-hr.js
check a1116fa8ac6b339f4a063fef2270771554aa09d1e0b257b41f7551eb13ed312f /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_120229484-hr30-062c3c' -o /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.http
check a1116fa8ac6b339f4a063fef2270771554aa09d1e0b257b41f7551eb13ed312f /opt/giftoy/.deploy-history/20261208_120229484-hr30-062c3c/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
