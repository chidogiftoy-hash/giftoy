#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c
if test -f "$d/committed"; then
check ad333c96f34fd60dd7f7a593b75a5a3c8916e1c2dc0925d48889911e1cd71e7c /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check ee7eff79907824a1ecf2fe975d351ca1dd8dfa01e4cdb67cf271a1fb3a69f63e /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check ad333c96f34fd60dd7f7a593b75a5a3c8916e1c2dc0925d48889911e1cd71e7c /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/dzveli/gm-hr.js
check ee7eff79907824a1ecf2fe975d351ca1dd8dfa01e4cdb67cf271a1fb3a69f63e /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js > /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check ee7eff79907824a1ecf2fe975d351ca1dd8dfa01e4cdb67cf271a1fb3a69f63e /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check ee7eff79907824a1ecf2fe975d351ca1dd8dfa01e4cdb67cf271a1fb3a69f63e /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.next public/gm-hr.js
check ad333c96f34fd60dd7f7a593b75a5a3c8916e1c2dc0925d48889911e1cd71e7c /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_130401464-hr38-44dc6c' -o /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.http
check ad333c96f34fd60dd7f7a593b75a5a3c8916e1c2dc0925d48889911e1cd71e7c /opt/giftoy/.deploy-history/20261208_130401464-hr38-44dc6c/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
