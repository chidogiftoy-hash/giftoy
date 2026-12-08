#!/bin/sh
# პროდუქციების სია: AdminProductController.php (ჩემი საწყობის ნაშთი). გამოძახება: sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F=app/Http/Controllers/Admin/AdminProductController.php
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check 89669e686dda3d1a8b85f1eefe6ba7d4b57fc81d13cebde8b577ecff39522ee9 $F
check e565136e5e2ddd81ea0ba21db53878b9eccd2c77d1a87749aaab5b6ad10c7145 "$D/AdminProductController.php.new"
cp -p $F "$D/AdminProductController.php.before" && check 89669e686dda3d1a8b85f1eefe6ba7d4b57fc81d13cebde8b577ecff39522ee9 "$D/AdminProductController.php.before"
docker compose exec -T app php -l < "$D/AdminProductController.php.new"
restore() {
  cat "$D/AdminProductController.php.before" > $F
  if check 89669e686dda3d1a8b85f1eefe6ba7d4b57fc81d13cebde8b577ecff39522ee9 $F; then echo ROLLBACK_OK; else echo ROLLBACK_FAILED; fi
}
trap 'rc=$?; trap - EXIT; if [ $rc -ne 0 ]; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
cat "$D/AdminProductController.php.new" > $F
check e565136e5e2ddd81ea0ba21db53878b9eccd2c77d1a87749aaab5b6ad10c7145 $F
docker compose exec -T app php -l /var/www/$F
docker compose exec -T app php < "$D/smoke.php" > "$D/smoke.txt" 2>&1 || true
cat "$D/smoke.txt"
grep -q PRODUCTS_SMOKE_OK "$D/smoke.txt"
trap - EXIT HUP INT TERM
echo PRODUCTS_OK
echo "ROLLBACK: cat $D/AdminProductController.php.before > /opt/giftoy/$F"
