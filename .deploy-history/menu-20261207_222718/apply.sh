#!/bin/sh
# გვერდითი მენიუ: GmFunctions.php + nav.blade.php. გამოძახება: sh apply.sh <deploy-history საქაღალდე>
set -eu
cd /opt/giftoy
D="$1"
F1=app/Services/GmFunctions.php
F2=resources/views/admin/partials/nav.blade.php
check() { h=$(sha256sum "$2" | cut -d " " -f1) && [ "$h" = "$1" ] || { echo "DIFF $2"; return 1; }; }
check 7fd9fe93db62071b8a853489f487b41a5f3c344139411deb2dfceb585b4b0a7d $F1
check c09e950ef278e5a46e00b26a4a7b590dabb01b81e472ec72a3f5d6bf51ac7924 $F2
check 1559f0d6427e793681723c6fd8e0f19f3a1c48d7ffa8840f22c1daa05807d470 "$D/GmFunctions.php.new"
check 5dc9579e0f4e084e20a52ce3253bf529c3de181930149672e4f106a1db283fcf "$D/nav.blade.php.new"
cp -p $F1 "$D/GmFunctions.php.before" && check 7fd9fe93db62071b8a853489f487b41a5f3c344139411deb2dfceb585b4b0a7d "$D/GmFunctions.php.before"
cp -p $F2 "$D/nav.blade.php.before" && check c09e950ef278e5a46e00b26a4a7b590dabb01b81e472ec72a3f5d6bf51ac7924 "$D/nav.blade.php.before"
docker compose exec -T app php -l < "$D/GmFunctions.php.new"
restore() {
  cat "$D/GmFunctions.php.before" > $F1
  cat "$D/nav.blade.php.before" > $F2
  if check 7fd9fe93db62071b8a853489f487b41a5f3c344139411deb2dfceb585b4b0a7d $F1 && check c09e950ef278e5a46e00b26a4a7b590dabb01b81e472ec72a3f5d6bf51ac7924 $F2; then echo ROLLBACK_OK; else echo ROLLBACK_FAILED; fi
}
trap 'rc=$?; trap - EXIT; if [ $rc -ne 0 ]; then restore; fi; exit $rc' EXIT
trap 'exit 1' HUP INT TERM
cat "$D/GmFunctions.php.new" > $F1
cat "$D/nav.blade.php.new" > $F2
check 1559f0d6427e793681723c6fd8e0f19f3a1c48d7ffa8840f22c1daa05807d470 $F1
check 5dc9579e0f4e084e20a52ce3253bf529c3de181930149672e4f106a1db283fcf $F2
docker compose exec -T app php -l /var/www/$F1
docker compose exec -T app php < "$D/smoke.php" > "$D/smoke.txt" 2>&1 || true
cat "$D/smoke.txt"
grep -q MENU_SMOKE_OK "$D/smoke.txt"
trap - EXIT HUP INT TERM
echo MENU_OK
echo "ROLLBACK: cat $D/GmFunctions.php.before > /opt/giftoy/$F1 ; cat $D/nav.blade.php.before > /opt/giftoy/$F2"
