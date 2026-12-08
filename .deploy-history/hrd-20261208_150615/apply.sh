#!/bin/sh
# HR speed: warm HR engine (hr-engine/daemon.mjs) + HrEngine.php that uses it, with the old one-shot runner as fallback.
# sh apply.sh <release dir>            install (checks, copy of old files, smoke test on made-up data, auto-restore on failure)
# sh apply.sh <release dir> rollback   put the old HrEngine.php and run.mjs back and stop the warm engine
set -eu
umask 077
cd /opt/giftoy
d=$1
name=$(basename "$d")
cd_in=/var/www/.deploy-history/$name
exec 9>.atvirtva.lock
flock -n 9 || { echo 'BUSY another upload is running'; exit 1; }
NB=$(grep -E '^HR_NODE_BINARY=' .env | cut -d= -f2- | tr -d '"' || true)
[ -n "$NB" ] || NB=/var/www/_node/node
app() { docker compose exec -T app "$@" </dev/null; }
check() {
    if [ "$1" = absent ]; then test ! -e "$2"; else
        printf '%s  %s\n' "$1" "$2" | sha256sum -c - >/dev/null 2>&1
    fi || { echo "DIFF $2"; return 1; }
}
stop_warm() {
    p=$(cat storage/app/hr/engine.pid 2>/dev/null || true)
    case "$p" in ''|*[!0-9]*) return 0;; esac
    app kill -TERM "$p" 2>/dev/null || true
}
restore_code() {
    while read -r p old new; do
        [ "$old" != absent ] || continue
        check "$old" "$d/before/$p" || return 1
        cp -p "$d/before/$p" "$d/restore.tmp" && mv -f "$d/restore.tmp" "$p" || return 1
    done < "$d/files"
    stop_warm
}
if [ "${2:-}" = rollback ]; then
    while read -r p old new; do [ "$old" = absent ] || check "$new" "$p"; done < "$d/files"
    restore_code
    while read -r p old new; do [ "$old" = absent ] || check "$old" "$p"; done < "$d/files"
    echo 'ROLLBACK_OK old HrEngine.php and run.mjs are back; warm engine stopped'
    exit 0
fi
if [ -f "$d/committed" ]; then
    while read -r p old new; do check "$new" "$p"; done < "$d/files"
    echo LIVE_VERIFIED; exit 0
fi

echo '== 1 checks'
app test -f "$cd_in/apply.sh" || { echo 'PATH container does not see the release folder'; exit 1; }
while read -r p old new; do
    check "$new" "$d/new/$p"
    check "$old" "$p"
    if [ "$old" != absent ]; then mkdir -p "$d/before/$(dirname "$p")"; cp -p "$p" "$d/before/$p"; check "$old" "$d/before/$p"; fi
done < "$d/files"
app php -l "$cd_in/new/app/Services/Hr/HrEngine.php"
for f in engine.mjs daemon.mjs run.mjs; do app "$NB" --check "$cd_in/new/hr-engine/$f"; done
app "$NB" -v
app sh -c 'command -v setsid || echo "no setsid (warm engine still starts, without its own session)"'
app php -r 'echo "opcache ", ini_get("opcache.enable"), " validate ", ini_get("opcache.validate_timestamps"), "\n";' || true

echo '== 2 smoke test on made-up data (new code + live worker)'
mkdir -p "$d/smoke/hr-engine"
for f in worker.mjs bucket.mjs paths.mjs assets.json embed.js; do cp -p "hr-engine/$f" "$d/smoke/hr-engine/$f"; done
cp "$d/new/hr-engine/engine.mjs" "$d/new/hr-engine/daemon.mjs" "$d/new/hr-engine/run.mjs" "$d/smoke/hr-engine/"
app "$NB" "$cd_in/smoke.mjs" "$cd_in/smoke" "$cd_in/smoke-data" | tee "$d/smoke.txt"
grep -qx SMOKE_OK "$d/smoke.txt"

echo '== 3 install'
install_file() {
    if [ -f "$1" ]; then cp -p "$1" "$d/install.tmp"; else install -m 0644 /dev/null "$d/install.tmp"; chmod 0644 "$d/install.tmp"; fi
    cat "$d/new/$1" > "$d/install.tmp"
    mv -f "$d/install.tmp" "$1"
}
trap 'rc=$?; if [ "$rc" != 0 ]; then echo "FAILED, restoring old files"; restore_code && echo RESTORED || echo ROLLBACK_FAILED; fi' EXIT
for p in hr-engine/engine.mjs hr-engine/daemon.mjs hr-engine/run.mjs app/Services/Hr/HrEngine.php; do install_file "$p"; done
while read -r p old new; do check "$new" "$p"; app sha256sum "/var/www/$p" | grep -q "^$new "; done < "$d/files"
app php -l /var/www/app/Services/Hr/HrEngine.php
for f in engine.mjs daemon.mjs run.mjs; do app "$NB" --check "/var/www/hr-engine/$f"; done

echo '== 4 installed runner on made-up data'
app "$NB" "$cd_in/smoke.mjs" /var/www "$cd_in/smoke-data-live" cli-only | tee "$d/smoke-live.txt"
grep -qx SMOKE_OK "$d/smoke-live.txt"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://giftoy.chido.ge/hr/training?release=$name")
echo "site /hr/training without sign-in: $code"
case "$code" in 200|302) ;; *) echo 'SITE unexpected status'; exit 1;; esac
touch "$d/committed"
trap - EXIT
echo LIVE_VERIFIED
