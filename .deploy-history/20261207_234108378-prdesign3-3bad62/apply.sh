#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62
if test -f "$d/committed"; then
check 7e6229526fe5edd76c794e7bb1fa4601d74e15d58ecae77972a8a782f62d6b63 /opt/giftoy/public/gm-fix.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 698a9a0d20faf0d7b1c961f4af2aae8abcb62c3ed16c964ddf919a3f6d313bd3 /opt/giftoy/public/gm-fix.js || exit 1
mkdir -p "$d/dzveli"
check 7e6229526fe5edd76c794e7bb1fa4601d74e15d58ecae77972a8a782f62d6b63 /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/dzveli/gm-fix.js
check 698a9a0d20faf0d7b1c961f4af2aae8abcb62c3ed16c964ddf919a3f6d313bd3 /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/dzveli/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.next
cat /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js > /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/dzveli/gm-fix.js /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.restore public/gm-fix.js || { echo ROLLBACK_FAILED; exit 2; }
check 698a9a0d20faf0d7b1c961f4af2aae8abcb62c3ed16c964ddf919a3f6d313bd3 /opt/giftoy/public/gm-fix.js || exit 1
echo ROLLBACK_OK
}
check 698a9a0d20faf0d7b1c961f4af2aae8abcb62c3ed16c964ddf919a3f6d313bd3 /opt/giftoy/public/gm-fix.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.next public/gm-fix.js
check 7e6229526fe5edd76c794e7bb1fa4601d74e15d58ecae77972a8a782f62d6b63 /opt/giftoy/public/gm-fix.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-fix.js?release=20261207_234108378-prdesign3-3bad62' -o /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.http
check 7e6229526fe5edd76c794e7bb1fa4601d74e15d58ecae77972a8a782f62d6b63 /opt/giftoy/.deploy-history/20261207_234108378-prdesign3-3bad62/gm-fix.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
