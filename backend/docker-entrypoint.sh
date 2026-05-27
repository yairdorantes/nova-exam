#!/usr/bin/env bash
set -e

if [ ! -d vendor ]; then
  composer install --no-interaction --prefer-dist
fi

composer dump-autoload --no-interaction >/dev/null

if [ ! -f .env ]; then
  cp .env.example .env
fi

if ! grep -q '^APP_KEY=base64:' .env; then
  php artisan key:generate --force --no-interaction >/dev/null
fi

php artisan config:clear >/dev/null

until mysqladmin ping --ssl=0 -h"${DB_HOST:-database}" -P"${DB_PORT:-3306}" -u"${DB_USERNAME:-nova_user}" -p"${DB_PASSWORD:-nova_password}" --silent; do
  echo "Waiting for database..."
  sleep 2
done

php artisan migrate --seed --force
php artisan serve --host=0.0.0.0 --port=8000
