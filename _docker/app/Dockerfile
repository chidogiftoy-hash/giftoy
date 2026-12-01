FROM php:8.2-fpm-bookworm

ARG user=giftoy
ARG uid=1002
ARG gid=1002

# სისტემური პაკეტები: gd (jpeg/png/webp), zip, intl, სურათების ოპტიმიზაცია, gosu (მომხმარებლის შეცვლა entrypoint-ში)
RUN apt-get update && apt-get install -y --no-install-recommends \
        git curl unzip zip gosu \
        libpng-dev libjpeg62-turbo-dev libfreetype6-dev libwebp-dev \
        libzip-dev libonig-dev libxml2-dev libicu-dev \
        jpegoptim optipng pngquant gifsicle webp \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql mbstring exif pcntl bcmath gd zip opcache intl \
    && pecl install redis && docker-php-ext-enable redis \
    && rm -rf /tmp/pear

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# აპის მომხმარებელი — იგივე UID/GID, რაც ჰოსტზე ფაილების მფლობელს (chown 1002:1002)
RUN set -eux; \
    if ! getent group "${gid}" >/dev/null; then groupadd -g "${gid}" "${user}"; fi; \
    useradd -m -u "${uid}" -g "${gid}" -s /bin/bash "${user}"; \
    mkdir -p "/home/${user}/.composer"; chown -R "${uid}:${gid}" "/home/${user}"

COPY _docker/app/php.ini /usr/local/etc/php/conf.d/zz-app.ini
COPY _docker/app/fpm-pool.conf /usr/local/etc/php-fpm.d/zz-app.conf
RUN sed -i "s/__USER__/${user}/; s/__GROUP__/$(getent group "${gid}" | cut -d: -f1)/" /usr/local/etc/php-fpm.d/zz-app.conf

COPY _docker/app/entrypoint.sh /usr/local/bin/app-entrypoint
RUN chmod +x /usr/local/bin/app-entrypoint

ENV APP_USER=${user} APP_UID=${uid} APP_GID=${gid} COMPOSER_HOME=/home/${user}/.composer

WORKDIR /var/www
ENTRYPOINT ["app-entrypoint"]
CMD ["php-fpm"]
