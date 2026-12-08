#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc
if test -f "$d/committed"; then
check b147157203125f402250b0770d0485ef01294a2d74eeaaba75495c7b814bc7e0 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check b147157203125f402250b0770d0485ef01294a2d74eeaaba75495c7b814bc7e0 /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/dzveli/gm-hr.js
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js > /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.next public/gm-hr.js
check b147157203125f402250b0770d0485ef01294a2d74eeaaba75495c7b814bc7e0 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_152740680-hr43-a36fcc' -o /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.http
check b147157203125f402250b0770d0485ef01294a2d74eeaaba75495c7b814bc7e0 /opt/giftoy/.deploy-history/20261208_152740680-hr43-a36fcc/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
