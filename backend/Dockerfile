FROM php:8.3-cli-alpine

WORKDIR /var/www/html

RUN apk add --no-cache bash icu-dev libzip-dev oniguruma-dev mysql-client \
    && docker-php-ext-install intl mbstring pdo_mysql zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY composer.json ./
RUN composer install --no-interaction --prefer-dist --no-scripts

COPY . .
RUN composer dump-autoload --no-interaction

EXPOSE 8000

ENTRYPOINT ["./docker-entrypoint.sh"]
