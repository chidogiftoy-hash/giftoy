#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47
if test -f "$d/committed"; then
check a986a6ed8323e0214515ccde64b1fd67b81aaae96249b70bb21f7d140956a1ef /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check b2567a946a97481873f2c0c21410e53179d235cc9084070530d744e8c919eb7a /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check a986a6ed8323e0214515ccde64b1fd67b81aaae96249b70bb21f7d140956a1ef /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/dzveli/gm-hr.js
check b2567a946a97481873f2c0c21410e53179d235cc9084070530d744e8c919eb7a /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js > /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check b2567a946a97481873f2c0c21410e53179d235cc9084070530d744e8c919eb7a /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check b2567a946a97481873f2c0c21410e53179d235cc9084070530d744e8c919eb7a /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.next public/gm-hr.js
check a986a6ed8323e0214515ccde64b1fd67b81aaae96249b70bb21f7d140956a1ef /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261207_204847543-tiles2-2a7d47' -o /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.http
check a986a6ed8323e0214515ccde64b1fd67b81aaae96249b70bb21f7d140956a1ef /opt/giftoy/.deploy-history/20261207_204847543-tiles2-2a7d47/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
