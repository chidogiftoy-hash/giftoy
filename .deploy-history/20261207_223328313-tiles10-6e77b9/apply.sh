#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9
if test -f "$d/committed"; then
check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/public/gm-hr.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check be840b3c3bc14f4db251113239d814ca64c148aeac39bb88b512866a29ed077c /opt/giftoy/public/gm-hr.js || exit 1
mkdir -p "$d/dzveli"
check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/dzveli/gm-hr.js
check be840b3c3bc14f4db251113239d814ca64c148aeac39bb88b512866a29ed077c /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/dzveli/gm-hr.js
cp -p public/gm-hr.js /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.next
cat /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js > /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/dzveli/gm-hr.js /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.restore && mv -f /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.restore public/gm-hr.js || { echo ROLLBACK_FAILED; exit 2; }
check be840b3c3bc14f4db251113239d814ca64c148aeac39bb88b512866a29ed077c /opt/giftoy/public/gm-hr.js || exit 1
echo ROLLBACK_OK
}
check be840b3c3bc14f4db251113239d814ca64c148aeac39bb88b512866a29ed077c /opt/giftoy/public/gm-hr.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.next public/gm-hr.js
check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/public/gm-hr.js || exit 1
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-hr.js?release=20261207_223328313-tiles10-6e77b9' -o /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.http
check 263854ed767c7f886db6b82824755b7b66b3c6e19800aeabaefa019a335e7785 /opt/giftoy/.deploy-history/20261207_223328313-tiles10-6e77b9/gm-hr.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
