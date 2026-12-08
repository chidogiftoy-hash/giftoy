#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783
if test -f "$d/committed"; then
check 6d4e0d1c4a9fe443b41f64cf545bca8a6ce3a6f8a41da9fa0d8d2841d0612dc5 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 371d29b50465bf078817f3b1c1ccd6a564a2572fb06e400a6a727670a4d9c5ef /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 6d4e0d1c4a9fe443b41f64cf545bca8a6ce3a6f8a41da9fa0d8d2841d0612dc5 /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/dzveli/gm-hr.js
check 371d29b50465bf078817f3b1c1ccd6a564a2572fb06e400a6a727670a4d9c5ef /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js > /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 371d29b50465bf078817f3b1c1ccd6a564a2572fb06e400a6a727670a4d9c5ef /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 371d29b50465bf078817f3b1c1ccd6a564a2572fb06e400a6a727670a4d9c5ef /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.next public/gm-hr.js
check 6d4e0d1c4a9fe443b41f64cf545bca8a6ce3a6f8a41da9fa0d8d2841d0612dc5 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_123739149-hr35-0d7783' -o /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.http
check 6d4e0d1c4a9fe443b41f64cf545bca8a6ce3a6f8a41da9fa0d8d2841d0612dc5 /opt/giftoy/.deploy-history/20261208_123739149-hr35-0d7783/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
