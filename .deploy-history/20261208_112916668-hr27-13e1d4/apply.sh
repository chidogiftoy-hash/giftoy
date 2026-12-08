#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4
if test -f "$d/committed"; then
check 601e46ad13021d78b4a660a6f9781c40f41d44e3d07ad42d2bfd39fe582dfa49 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 55588c5f030a75a4ec7b88db93ca5bca6a70c0801266e058273c95fbe23dcb1c /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 601e46ad13021d78b4a660a6f9781c40f41d44e3d07ad42d2bfd39fe582dfa49 /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/dzveli/gm-hr.js
check 55588c5f030a75a4ec7b88db93ca5bca6a70c0801266e058273c95fbe23dcb1c /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js > /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check 55588c5f030a75a4ec7b88db93ca5bca6a70c0801266e058273c95fbe23dcb1c /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check 55588c5f030a75a4ec7b88db93ca5bca6a70c0801266e058273c95fbe23dcb1c /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.next public/gm-hr.js
check 601e46ad13021d78b4a660a6f9781c40f41d44e3d07ad42d2bfd39fe582dfa49 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261208_112916668-hr27-13e1d4' -o /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.http
check 601e46ad13021d78b4a660a6f9781c40f41d44e3d07ad42d2bfd39fe582dfa49 /opt/giftoy/.deploy-history/20261208_112916668-hr27-13e1d4/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
