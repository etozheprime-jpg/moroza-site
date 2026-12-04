#!/usr/bin/env bash
# Установка MOROZA на Ubuntu 22.04+/Debian 12 с бесплатным SSL Let's Encrypt.
# Запуск: sudo DOMAIN=moroza.lt EMAIL=admin@moroza.lt bash deploy/ssl-setup.sh
set -euo pipefail
DOMAIN="${DOMAIN:-moroza.lt}"
EMAIL="${EMAIL:?set EMAIL}"
apt-get update
apt-get install -y nginx certbot python3-certbot-nginx rsync
mkdir -p /var/www/moroza /var/www/certbot
rsync -a --delete --exclude deploy --exclude docs --exclude scripts ./ /var/www/moroza/
cp deploy/nginx.conf /etc/nginx/sites-available/moroza
sed -i "s/moroza\.lt/${DOMAIN}/g" /etc/nginx/sites-available/moroza
ln -sf /etc/nginx/sites-available/moroza /etc/nginx/sites-enabled/moroza
grep -q "zone=api" /etc/nginx/nginx.conf || sed -i '/http {/a \    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;' /etc/nginx/nginx.conf
# Первичный выпуск сертификата (временно только 80 порт)
certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" -d "www.$DOMAIN" --email "$EMAIL" --agree-tos --non-interactive || \
  certbot certonly --standalone --pre-hook "systemctl stop nginx" --post-hook "systemctl start nginx" -d "$DOMAIN" -d "www.$DOMAIN" --email "$EMAIL" --agree-tos --non-interactive
nginx -t && systemctl reload nginx
systemctl enable --now certbot.timer   # автопродление
echo "✓ https://$DOMAIN готов. Проверьте: https://www.ssllabs.com/ssltest/analyze.html?d=$DOMAIN и https://hstspreload.org"
