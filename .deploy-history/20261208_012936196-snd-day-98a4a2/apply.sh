#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2
if test -f "$d/committed"; then
check 80f25b4e7d3982328fc4b5c9986e70d57ba6162bf9ff9185d60f4642b1e6f860 /opt/giftoy/public/gm-fix.js || exit 1; check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/public/gm-fix.js || exit 1; check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 80f25b4e7d3982328fc4b5c9986e70d57ba6162bf9ff9185d60f4642b1e6f860 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-fix.js
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.next
cat /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js > /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.next
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-hr.js
check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js > /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-fix.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.restore public/gm-fix.js || { echo ROLLBACK_FAILED; exit 2; }
cp -p /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/public/gm-fix.js || exit 1; check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/public/gm-fix.js || exit 1; check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.next public/gm-fix.js
mv -f /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.next public/gm-hr.js
check 80f25b4e7d3982328fc4b5c9986e70d57ba6162bf9ff9185d60f4642b1e6f860 /opt/giftoy/public/gm-fix.js || exit 1; check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-fix.js?release=20261208_012936196-snd-day-98a4a2' -o /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.http
check 80f25b4e7d3982328fc4b5c9986e70d57ba6162bf9ff9185d60f4642b1e6f860 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-fix.js.http
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_012936196-snd-day-98a4a2' -o /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.http
check 166f218ccce5c28a5ba3149b4053294d389e21146f0f45c431eb7853fb99a8f5 /opt/giftoy/.deploy-history/20261208_012936196-snd-day-98a4a2/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
