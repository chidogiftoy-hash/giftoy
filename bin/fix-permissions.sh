#!/bin/sh
# ჰოსტზე (root-ით): პროექტის ფაილების მფლობელი და უფლებები.
#   sudo sh bin/fix-permissions.sh
set -e
cd "$(dirname "$0")/.."
envv() { sed -n "s/^$1=//p" .env 2>/dev/null | tail -1 | tr -d '"\r'; }
APP_UID="$(envv APP_UID)"; APP_GID="$(envv APP_GID)"; WRITABLE_DIRS="$(envv WRITABLE_DIRS)"
U="${APP_UID:-1002}"; G="${APP_GID:-1002}"

echo "→ მფლობელი $U:$G"
chown -R "$U:$G" .

echo "→ კოდი: საქაღალდე 755, ფაილი 644 (შესრულებადი ფაილები — მაგ. _node/node — შესრულებადად რჩება)"
find . -path ./node_modules -prune -o -path ./vendor -prune -o -path ./storage -prune -o -path ./.git -prune -o -type d -exec chmod 755 {} +
find . -path ./node_modules -prune -o -path ./vendor -prune -o -path ./storage -prune -o -path ./.git -prune -o -type f -exec chmod u+rw,go+r,go-w {} +

echo "→ ჩასაწერი: storage, bootstrap/cache ${WRITABLE_DIRS} — 2775 / 664"
for d in storage bootstrap/cache $WRITABLE_DIRS; do
  mkdir -p "$d"
  find "$d" -type d -exec chmod 2775 {} +
  find "$d" -type f -exec chmod 664 {} +
done

echo "→ შესრულებადი: artisan, bin/*, entrypoint, Node (_node/node — სალარო/HR engine)"
chmod 755 artisan bin/* _docker/app/entrypoint.sh 2>/dev/null || true
[ -f _node/node ] && chmod 755 _node/node
[ -f .env ] && chmod 640 .env

# SELinux (AlmaLinux): კონტეინერს პროექტის კითხვა/ჩაწერა რომ შეეძლოს
if command -v getenforce >/dev/null 2>&1 && [ "$(getenforce)" = "Enforcing" ]; then
  echo "→ SELinux: container_file_t"
  chcon -R -t container_file_t . 2>/dev/null || echo "   ⚠️ chcon ვერ შესრულდა — ნახე DOCKER-KA.md"
fi
echo "✓ მზადაა"
