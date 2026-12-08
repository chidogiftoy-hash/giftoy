#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096
if test -f "$d/committed"; then
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 623ac6eafee791bb78eb15f07be466b0d733c718c3aef29b3fd4b7e0cb2db20a /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/dzveli/gm-hr.js
check 623ac6eafee791bb78eb15f07be466b0d733c718c3aef29b3fd4b7e0cb2db20a /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js > /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 623ac6eafee791bb78eb15f07be466b0d733c718c3aef29b3fd4b7e0cb2db20a /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 623ac6eafee791bb78eb15f07be466b0d733c718c3aef29b3fd4b7e0cb2db20a /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.next public/gm-hr.js
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_141650687-hr42-5a2096' -o /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.http
check 5aa64cfb9e93f1ba197def3619c76609df31ba8306c966eea0fdf31b41d928e7 /opt/giftoy/.deploy-history/20261208_141650687-hr42-5a2096/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
