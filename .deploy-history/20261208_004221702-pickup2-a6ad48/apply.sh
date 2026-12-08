#!/bin/sh
set -eu
cd /opt/giftoy
exec 9>.atvirtva.lock
flock -n 9 || { echo BUSY; exit 1; }
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }; 
d=/opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48
if test -f "$d/committed"; then
check c9c761f9fb69d51117513ecf66764a445722b61167fa8529313bcf7c89a5b203 /opt/giftoy/routes/hr.php || exit 1; check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/public/gm-fix.js || exit 1
echo LIVE_VERIFIED; exit 0; fi
check 8e717986058c4357b6dd1f357aa6f5332de020c981ddc57cbf53aa64e8e03685 /opt/giftoy/routes/hr.php || exit 1; check 5e642afdf503ff6100a3cda5e5c60714f803ab29bd5e4741dac879cd59b1edc4 /opt/giftoy/public/gm-fix.js || exit 1
mkdir -p "$d/dzveli"
check c9c761f9fb69d51117513ecf66764a445722b61167fa8529313bcf7c89a5b203 /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php
cp -p routes/hr.php /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/hr.php
check 8e717986058c4357b6dd1f357aa6f5332de020c981ddc57cbf53aa64e8e03685 /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/hr.php
cp -p routes/hr.php /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.next
cat /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php > /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.next
docker compose exec -T app php -l < /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.next
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/gm-fix.js
check 5e642afdf503ff6100a3cda5e5c60714f803ab29bd5e4741dac879cd59b1edc4 /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/gm-fix.js
cp -p public/gm-fix.js /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.next
cat /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js > /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.next
restore() {
cp -p /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/hr.php /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.restore && mv -f /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.restore routes/hr.php || { echo ROLLBACK_FAILED; exit 2; }
cp -p /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/dzveli/gm-fix.js /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.restore && mv -f /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.restore public/gm-fix.js || { echo ROLLBACK_FAILED; exit 2; }
check 8e717986058c4357b6dd1f357aa6f5332de020c981ddc57cbf53aa64e8e03685 /opt/giftoy/routes/hr.php || exit 1; check 5e642afdf503ff6100a3cda5e5c60714f803ab29bd5e4741dac879cd59b1edc4 /opt/giftoy/public/gm-fix.js || exit 1
echo ROLLBACK_OK
}
check 8e717986058c4357b6dd1f357aa6f5332de020c981ddc57cbf53aa64e8e03685 /opt/giftoy/routes/hr.php || exit 1; check 5e642afdf503ff6100a3cda5e5c60714f803ab29bd5e4741dac879cd59b1edc4 /opt/giftoy/public/gm-fix.js || exit 1
trap 'rc=$?; trap - EXIT; if test $rc -ne 0; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
mv -f /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/hr.php.next routes/hr.php
mv -f /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.next public/gm-fix.js
check c9c761f9fb69d51117513ecf66764a445722b61167fa8529313bcf7c89a5b203 /opt/giftoy/routes/hr.php || exit 1; check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/public/gm-fix.js || exit 1
docker compose exec -T app php -l routes/hr.php
docker compose exec -T app sha256sum routes/hr.php | grep -q '^c9c761f9fb69d51117513ecf66764a445722b61167fa8529313bcf7c89a5b203 '
curl -fsS --max-time 20 'https://giftoy.chido.ge/gm-fix.js?release=20261208_004221702-pickup2-a6ad48' -o /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.http
check 2b1f1dfdd09f52bbae1af0d1cb7f68f4abc4c43842052f0bf9b5d7bc7b6636f9 /opt/giftoy/.deploy-history/20261208_004221702-pickup2-a6ad48/gm-fix.js.http
touch "$d/committed"
trap - EXIT HUP INT TERM
echo LIVE_VERIFIED
