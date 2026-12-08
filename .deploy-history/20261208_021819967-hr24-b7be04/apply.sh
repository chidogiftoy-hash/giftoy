#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04
if test -f "$d/committed"; then
check b86f5fc51c058f0ae19e364f36ce1d89dc540531313e2da1fed2d08a9ceaed07 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check b86f5fc51c058f0ae19e364f36ce1d89dc540531313e2da1fed2d08a9ceaed07 /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/dzveli/gm-hr.js
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js > /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check eb4015edb676c191bc170d4c0f30c40cd5c2701c87cf3ebc5124e4ccb337e628 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.next public/gm-hr.js
check b86f5fc51c058f0ae19e364f36ce1d89dc540531313e2da1fed2d08a9ceaed07 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_021819967-hr24-b7be04' -o /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.http
check b86f5fc51c058f0ae19e364f36ce1d89dc540531313e2da1fed2d08a9ceaed07 /opt/giftoy/.deploy-history/20261208_021819967-hr24-b7be04/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
