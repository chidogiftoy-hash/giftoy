#!/bin/sh
# Giftoy / Chido — PHP კონტეინერის გაშვება.
# 1) root-ით ასწორებს Laravel-ის ჩასაწერ საქაღალდეებს (მფლობელი = APP_UID:APP_GID, საქაღალდე 2775, ფაილი 664)
# 2) app როლში: composer install (თუ vendor არ არის), storage:link, (სურვილით) migrate, ქეში
# 3) აპის პროცესი: php-fpm (workers — APP_USER) ან queue/scheduler — პირდაპირ APP_USER-ით
set -e

APP_DIR="${APP_DIR:-/var/www}"
APP_UID="${APP_UID:-1002}"
APP_GID="${APP_GID:-1002}"
ROLE="${CONTAINER_ROLE:-app}"
cd "$APP_DIR"

log() { echo "[entrypoint:$ROLE] $*"; }
envv() { sed -n "s/^$1=//p" .env 2>/dev/null | tail -1 | tr -d '"\r'; }   # მნიშვნელობა .env-დან
as_app() { gosu "$APP_UID:$APP_GID" "$@"; }

if [ "$(id -u)" = "0" ]; then
    # ---- უფლებები ----
    mkdir -p storage/app/public storage/app/cash \
             storage/framework/cache/data storage/framework/sessions storage/framework/views \
             storage/framework/testing storage/framework/cash-css storage/logs bootstrap/cache
    for dir in storage bootstrap/cache $WRITABLE_DIRS; do
        [ -e "$dir" ] || mkdir -p "$dir"
        # მხოლოდ ის, რაც სხვას ეკუთვნის (სწრაფია დიდ storage-ზეც)
        find "$dir" \( ! -user "$APP_UID" -o ! -group "$APP_GID" \) -exec chown -h "$APP_UID:$APP_GID" {} + 2>/dev/null || true
        find "$dir" -type d ! -perm -2775 -exec chmod 2775 {} + 2>/dev/null || true
        find "$dir" -type f ! -perm -0664 -exec chmod ug+rw {} + 2>/dev/null || true
    done
    # artisan-ს და .env-ს მფლობელი აპის მომხმარებელი უნდა იყოს (key:generate ჩაწერს .env-ში)
    [ -f .env ] && chown "$APP_UID:$APP_GID" .env && chmod 640 .env || true
fi

if [ "$ROLE" = "app" ]; then
    if [ ! -f .env ]; then
        log "⚠️  .env არ არსებობს — დააკოპირე .env.docker.example → .env და შეავსე"
    fi
    if [ ! -f vendor/autoload.php ]; then
        log "composer install..."
        as_app composer install --no-interaction --prefer-dist --optimize-autoloader ${COMPOSER_NO_DEV:+--no-dev}
    fi
    if [ -f .env ] && ! grep -qE '^APP_KEY=.+' .env; then
        log "APP_KEY ცარიელია — ვქმნი"
        as_app php artisan key:generate --force || true
    fi
    if [ ! -e public/storage ]; then
        as_app php artisan storage:link || true
    fi
    if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
        log "migrate --force"
        as_app php artisan migrate --force || log "⚠️  მიგრაცია ვერ შესრულდა — ნახე ლოგი"
    fi
    if [ "$(envv APP_ENV)" = "production" ]; then
        # config/route/view cache. თუ რომელიმე ვერ შეიქმნა — ქეში იშლება, რომ ნახევრად აწყობილი ქეში საიტს არ გააფუჭებს
        as_app php artisan optimize || { log "⚠️  optimize ვერ შესრულდა — ქეში იშლება"; as_app php artisan optimize:clear || true; }
    else
        as_app php artisan optimize:clear || true
    fi
    log "php-fpm იწყება (workers: $(getent passwd "$APP_UID" | cut -d: -f1))"
    exec "$@"
fi

# queue / scheduler: ველოდებით vendor-ს (app კონტეინერი აყენებს)
i=0
while [ ! -f vendor/autoload.php ] && [ $i -lt 120 ]; do sleep 2; i=$((i+1)); done
exec gosu "$APP_UID:$APP_GID" "$@"
