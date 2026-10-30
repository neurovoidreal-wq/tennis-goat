#!/usr/bin/env bash
# Run ONCE on the Hostinger KVM as root:  bash setup-server.sh seudominio.com
set -euo pipefail
DOMAIN="${1:?Uso: bash setup-server.sh seudominio.com}"

apt-get update
apt-get install -y nginx certbot python3-certbot-nginx rsync

mkdir -p /var/www/tennis-goat
chown -R "${SUDO_USER:-root}":www-data /var/www/tennis-goat

cat > /etc/nginx/sites-available/tennis-goat <<NGINX
server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};
    root /var/www/tennis-goat;
    index index.html;

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public";
    }
    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/tennis-goat /etc/nginx/sites-enabled/tennis-goat
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Free HTTPS (the domain's DNS must already point to this server's IP)
certbot --nginx -d "${DOMAIN}" -d "www.${DOMAIN}" --non-interactive --agree-tos --register-unsafely-without-email --redirect

ufw allow 'Nginx Full' >/dev/null 2>&1 || true
echo "Pronto: https://${DOMAIN}"
