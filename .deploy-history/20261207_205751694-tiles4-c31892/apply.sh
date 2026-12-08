#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892
if test -f "$d/committed"; then
check a957bd1676e5716a2139a30f6ceac054d654a2850530015d956bc60f43757a80 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check b3a03b5adc455ba45e087f42524e0d6b301bcea6626f9dfb142097056e8ecd21 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check a957bd1676e5716a2139a30f6ceac054d654a2850530015d956bc60f43757a80 /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/dzveli/gm-hr.js
check b3a03b5adc455ba45e087f42524e0d6b301bcea6626f9dfb142097056e8ecd21 /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js > /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check b3a03b5adc455ba45e087f42524e0d6b301bcea6626f9dfb142097056e8ecd21 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check b3a03b5adc455ba45e087f42524e0d6b301bcea6626f9dfb142097056e8ecd21 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.next public/gm-hr.js
check a957bd1676e5716a2139a30f6ceac054d654a2850530015d956bc60f43757a80 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261207_205751694-tiles4-c31892' -o /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.http
check a957bd1676e5716a2139a30f6ceac054d654a2850530015d956bc60f43757a80 /opt/giftoy/.deploy-history/20261207_205751694-tiles4-c31892/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
