#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876
if test -f "$d/committed"; then
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/dzveli/gm-hr.js
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js > /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.next public/gm-hr.js
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_021111422-pins23-19a876' -o /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.http
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/.deploy-history/20261208_021111422-pins23-19a876/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
