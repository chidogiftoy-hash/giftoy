#!/bin/sh
# გაცემის კოდი, ნაწილი 1: order_pickups ცხრილი (ახალი მიგრაცია) + AdminOrderController.php. გამოძახება: sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=app/Http/Controllers/Admin/AdminOrderController.php
MG=database/migrations/2026_12_07_180000_create_order_pickups.php
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check 649f17cab91e5ba59fc0dde3bd106ff09ff2bf5108ef910f7c3f3af561584ef2 $F
check 4edd48f372f4f33316f13528f5408f59cba00857ceaeb9e5d80146bc89de136f "$D/AdminOrderController.php.new"
check dd3d4832d67c05ebd7eab904747b7ae9315c1dd7e377de031258471047886a43 "$D/migration.php"
if [ -e $MG ]; then check dd3d4832d67c05ebd7eab904747b7ae9315c1dd7e377de031258471047886a43 $MG; else echo "migration file: new"; fi
cp -p $F "$D/AdminOrderController.php.before" && check 649f17cab91e5ba59fc0dde3bd106ff09ff2bf5108ef910f7c3f3af561584ef2 "$D/AdminOrderController.php.before"
docker compose exec -T app php -l < "$D/AdminOrderController.php.new"
docker compose exec -T app php -l < "$D/migration.php"
# 1) ცხრილი (ორდერებს არ ეხება — მხოლოდ ახალი ცხრილი)
if [ ! -e $MG ]; then install -m 0644 "$D/migration.php" $MG; fi
docker compose exec -T app php artisan migrate --force --path=$MG
docker compose exec -T app php artisan migrate:status --path=$MG | tee "$D/migrate-status.txt"
grep -q Ran "$D/migrate-status.txt"
# 2) კონტროლერი
restore() {
  cat "$D/AdminOrderController.php.before" > $F
  if check 649f17cab91e5ba59fc0dde3bd106ff09ff2bf5108ef910f7c3f3af561584ef2 $F; then echo ROLLBACK_OK; else echo ROLLBACK_FAILED; fi
}
trap 'rc=$?; trap - EXIT; if [ $rc -ne 0 ]; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
cat "$D/AdminOrderController.php.new" > $F
check 4edd48f372f4f33316f13528f5408f59cba00857ceaeb9e5d80146bc89de136f $F
docker compose exec -T app php -l /var/www/$F
docker compose exec -T app php < "$D/smoke.php" > "$D/smoke.txt" 2>&1 || true
cat "$D/smoke.txt"
grep -q PICKUP_SMOKE_OK "$D/smoke.txt"
trap - EXIT HUP INT TERM
echo PICKUP_SERVER_OK
echo "ROLLBACK (controller): cat $D/AdminOrderController.php.before > /opt/giftoy/$F"
