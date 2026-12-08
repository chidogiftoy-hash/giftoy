#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729
if test -f "$d/committed"; then
check 6d2682566cc7cb10a0fccf8148c99267f8224cbfa9fa15a26794eda3ad34b5fc /opt/giftoy/public/gm-fix.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 9e470c3856b98a0e005c062444ef24e06133a73cacdbdcf93ecfe5dfa5e96f1c /opt/giftoy/public/gm-fix.js || exit 1
mkdir -p "$d/dzveli"
check 6d2682566cc7cb10a0fccf8148c99267f8224cbfa9fa15a26794eda3ad34b5fc /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/dzveli/gm-fix.js
check 9e470c3856b98a0e005c062444ef24e06133a73cacdbdcf93ecfe5dfa5e96f1c /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/dzveli/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.next
cat /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js > /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/dzveli/gm-fix.js /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.restore public/gm-fix.js || { echo ROLLBACK_FAILED; exit 2; }
check 9e470c3856b98a0e005c062444ef24e06133a73cacdbdcf93ecfe5dfa5e96f1c /opt/giftoy/public/gm-fix.js || exit 1
echo ROLLBACK_OK
}
check 9e470c3856b98a0e005c062444ef24e06133a73cacdbdcf93ecfe5dfa5e96f1c /opt/giftoy/public/gm-fix.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.next public/gm-fix.js
check 6d2682566cc7cb10a0fccf8148c99267f8224cbfa9fa15a26794eda3ad34b5fc /opt/giftoy/public/gm-fix.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-fix.js?release=20261207_231536798-prdesign-ba3729' -o /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.http
check 6d2682566cc7cb10a0fccf8148c99267f8224cbfa9fa15a26794eda3ad34b5fc /opt/giftoy/.deploy-history/20261207_231536798-prdesign-ba3729/gm-fix.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
