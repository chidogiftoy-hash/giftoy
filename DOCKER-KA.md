# test.chido.ge — Docker (Laravel + სალარო + ინვოისები)

## ფაილები

```
docker-compose.yml                 ← ყველა სერვისი
docker-compose.shared-caddy.yml    ← ვარიანტი B (იმავე სერვერზე giftoy-caddy)
.env.docker.example                ← .env-ის ნიმუში (Laravel + Docker)
.dockerignore
_docker/app/Dockerfile             ← PHP 8.2-FPM (gd/webp, intl, zip, redis, opcache, gosu)
_docker/app/php.ini
_docker/app/fpm-pool.conf          ← workers = giftoy (1002)
_docker/app/entrypoint.sh          ← უფლებები, composer, storage:link, migrate, cache
_docker/caddy/Caddyfile            ← test.chido.ge + ავტომატური HTTPS
_docker/db/init/                   ← *.sql აქ ჩადე (იმპორტდება მხოლოდ პირველ გაშვებაზე)
bin/artisan, bin/composer          ← artisan/composer აპის მომხმარებლით
bin/fix-permissions.sh             ← ჰოსტზე უფლებების გასწორება
```

ძველი ფაილები, რომლებიც აღარ გამოიყენება: პროექტის ძირის `Caddyfile`, `_docker/nginx/`. (წაშლა არ არის აუცილებელი.)

## სერვისები

| სერვისი | რას აკეთებს |
|---|---|
| `app` | PHP-FPM. გაშვებისას ასწორებს უფლებებს, აყენებს vendor-ს, ქმნის `public/storage`-ს |
| `queue` | `queue:work` — `QUEUE_CONNECTION=database`-ისთვის (ადრე არ გეშვებოდა) |
| `scheduler` | `schedule:work` — cron-ის ნაცვლად |
| `caddy` | test.chido.ge, HTTPS (Let's Encrypt), gzip/zstd, დაცვის header-ები |
| `db` | MariaDB 10.11, utf8mb4. პორტი მხოლოდ `127.0.0.1:9098` |
| `ftp` | სურვილისამებრ (`COMPOSE_PROFILES=web,ftp`), პორტი 2121 — giftoy-ftp-ს არ ეჯახება |

## Permission — როგორ არის მოწყობილი

**პრობლემა, რაც ადრე იყო:** კონტეინერი `USER giftoy`-ით ეშვებოდა, ამიტომ თავად ვერ ასწორებდა უფლებებს. `docker compose exec app php artisan ...` root-ით ქმნიდა ფაილებს `storage/`-ში (`laravel.log`, ქეში). შემდეგ საიტი მათ ვერ წერდა → **500 / Permission denied**.

**ახლა:**
1. ჰოსტზე ყველა ფაილის მფლობელია `1002:1002` (`giftoy`, იგივე FTP-სთვის).
2. `app` კონტეინერი root-ით იწყება მხოლოდ იმისთვის, რომ `storage/` და `bootstrap/cache/` გაასწოროს:
   - მფლობელი `1002:1002`;
   - საქაღალდე `2775` (setgid — ახალი ფაილები იმავე ჯგუფში რჩება);
   - ფაილი `664`.
3. PHP-FPM workers ეშვება `giftoy`-ით. საიტის ყველა ახალი ფაილი (ლოგი, ქეში, სალაროს ფოტოები, ინვოისის ლოგო) `giftoy`-ს ეკუთვნის.
4. `queue` და `scheduler` თავიდანვე `giftoy`-ით მუშაობს.
5. artisan/composer **ყოველთვის** ასე გაუშვი:
   ```bash
   ./bin/artisan migrate
   ./bin/composer require vendor/package
   ```
   (ან `docker compose exec -u 1002:1002 app php artisan ...`). root-ით ნუ გაუშვებ.
6. თუ საიტი public/-ში წერს (მაგ. `public/uploads`), დაამატე `.env`-ში: `WRITABLE_DIRS="public/uploads"`.
7. Caddy პროექტს მხოლოდ კითხულობს (`:ro`).

## ინსტალაცია (ვარიანტი A — ცალკე სერვერი ან 80/443 თავისუფალია)

### 1. DNS

`test.chido.ge` → A ჩანაწერი → სერვერის IP.

Cloudflare-ის შემთხვევაში პირველად ჩართე **DNS only** (ნაცრისფერი ღრუბელი), სანამ Caddy სერტიფიკატს აიღებს. თუ შემდეგ proxy-ს (ნარინჯისფერს) ჩართავ, SSL/TLS რეჟიმი უნდა იყოს **Full (strict)**.

### 2. ფაილები

```bash
mkdir -p /opt/giftoy && cd /opt/giftoy
# ჩააკოპირე Laravel პროექტი (app/, config/, public/, resources/, routes/, composer.json ...)
# + ამ პაკეტის ფაილები ზემოდან (docker-compose.yml, _docker/, bin/ ...)
cp .env.docker.example .env
nano .env          # DB_PASSWORD, MAIL_*, ACME_EMAIL
```

### 3. ბაზა

ძველი ბაზის ასლი დადე `_docker/db/init/01-dump.sql`-ად. ის მხოლოდ **პირველ** გაშვებაზე იმპორტდება.

### 4. უფლებები ჰოსტზე

```bash
sudo sh bin/fix-permissions.sh
```

### 5. გაშვება

```bash
docker compose up -d --build
docker compose logs -f app            # დაელოდე: "php-fpm იწყება (workers: giftoy)"
./bin/artisan migrate --force         # სალარო, ინვოისები და სხვ. მიგრაციები
./bin/artisan optimize
```

### 6. შემოწმება

```bash
docker compose ps                     # ყველა: running / healthy
curl -I https://test.chido.ge         # HTTP/2 200 (ან 302 /login)
docker compose exec app ls -ln storage   # მფლობელი 1002 1002
```

ბრაუზერში:
- `https://test.chido.ge/admin`;
- `/admin/cash/employee`;
- `/admin/invoices`.

## ვარიანტი B — იმავე სერვერზე, სადაც giftoy.ge მუშაობს

80/443-ს უკვე `giftoy-caddy` იკავებს, ამიტომ ახალი caddy არ ეშვება. test.chido.ge-ს არსებული caddy მოემსახურება.

1. ქსელის სახელი:
   ```bash
   docker network ls | grep giftoy
   ```
   ჩვეულებრივ `giftoy_default`.
2. `/opt/giftoy/.env`:
   ```
   COMPOSE_FILE=docker-compose.yml:docker-compose.shared-caddy.yml
   COMPOSE_PROFILES=
   PROXY_NETWORK=giftoy_default
   APP_DIR=/var/www_chido
   ```
3. giftoy-ის `docker-compose.yml` → `caddy.volumes`-ში დაამატე:
   ```yaml
         - /opt/giftoy:/var/www_chido:ro
   ```
4. giftoy-ის `Caddyfile`-ის ბოლოს დაამატე:
   ```
   test.chido.ge {
       root * /var/www_chido/public
       encode zstd gzip
       request_body {
           max_size 100MB
       }
       header X-Robots-Tag "noindex, nofollow"
       @hidden {
           path */.*
           not path /.well-known/*
       }
       respond @hidden 404
       php_fastcgi chido-test-app:9000
       file_server
   }
   ```
5. გაშვება:
   ```bash
   cd /opt/giftoy && sudo sh bin/fix-permissions.sh && docker compose up -d --build
   cd /opt/apps/giftoy && docker compose up -d caddy      # ახალი volume
   docker exec giftoy-caddy caddy reload --config /etc/caddy/Caddyfile
   ```

`APP_DIR` ორივე კონტეინერში ერთი და იგივე უნდა იყოს (`/var/www_chido`). php_fastcgi PHP-ს ფაილის სრულ გზას გადასცემს, ამიტომ გზა ორივეგან ერთნაირად უნდა არსებობდეს.

## ყოველდღიური ბრძანებები

```bash
docker compose ps
docker compose logs -f app queue
docker compose restart app queue scheduler      # კოდის განახლების შემდეგ (queue კოდს ქეშავს!)
./bin/artisan optimize:clear
./bin/artisan migrate --force
docker compose exec db sh -c 'mariadb-dump -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' > backup-$(date +%F).sql
```

## პრობლემები

| ნიშანი | გამოსწორება |
|---|---|
| `Permission denied` storage/logs | `sudo sh bin/fix-permissions.sh && docker compose restart app` |
| root-ის ფაილები storage-ში | artisan root-ით გაეშვა → `docker compose restart app` (თავად გაასწორებს). შემდეგ მხოლოდ `./bin/artisan` |
| 502 Bad Gateway | `docker compose logs app` — vendor ჯერ ყენდება (პირველ გაშვებაზე 1–3 წთ) ან PHP შეცდომაა |
| სერტიფიკატი არ გაიცა | DNS ჯერ არ მოედო / Cloudflare proxy ჩართულია / 80 პორტი დახურულია (`firewall-cmd --add-service=http --add-service=https --permanent && firewall-cmd --reload`) |
| AlmaLinux: კონტეინერი ფაილებს ვერ ხედავს | SELinux: `fix-permissions.sh` თავად აკეთებს `chcon -t container_file_t`. თუ არ ეშველა: volume-ებს დაუმატე `:z` |
| `/cash-ui/embed/*.css` 500 | `storage/framework/cash-css` ჩასაწერია? → `docker compose restart app` |
| ცვლილება არ ჩანს | `APP_ENV=production` → `./bin/artisan optimize` (ან `optimize:clear`) |
| queue ძველ კოდს ასრულებს | `docker compose restart queue` |
