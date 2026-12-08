#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46
if test -f "$d/committed"; then
check 31ab01178dc211e0cbae1047dcf77e71111816e2177e3cf7dab467773b0627b3 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 776933d0ad80aed6dfe69bb93d9c657dcc1667ab6e4aa747ef0421cce241f2b2 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 31ab01178dc211e0cbae1047dcf77e71111816e2177e3cf7dab467773b0627b3 /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/dzveli/gm-hr.js
check 776933d0ad80aed6dfe69bb93d9c657dcc1667ab6e4aa747ef0421cce241f2b2 /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js > /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 776933d0ad80aed6dfe69bb93d9c657dcc1667ab6e4aa747ef0421cce241f2b2 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 776933d0ad80aed6dfe69bb93d9c657dcc1667ab6e4aa747ef0421cce241f2b2 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.next public/gm-hr.js
check 31ab01178dc211e0cbae1047dcf77e71111816e2177e3cf7dab467773b0627b3 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261207_211028268-tiles6-917f46' -o /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.http
check 31ab01178dc211e0cbae1047dcf77e71111816e2177e3cf7dab467773b0627b3 /opt/giftoy/.deploy-history/20261207_211028268-tiles6-917f46/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
