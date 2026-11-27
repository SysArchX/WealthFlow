#!/usr/bin/env bash
set -euo pipefail

# Uso: sudo DOMAIN=api.exemplo.com LE_EMAIL=voce@email.com bash setup-vps.sh [DIR_DO_REPOSITORIO]
SRC_DIR="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
APP_DIR="/opt/wealthflow-api"
DATA_DIR="/var/lib/wealthflow"

: "${DOMAIN:?Defina DOMAIN com o domínio da API}"
: "${LE_EMAIL:?Defina LE_EMAIL com seu e-mail para o certificado TLS}"

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y ca-certificates curl nginx certbot python3-certbot-nginx

if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi

id -u wealthflow >/dev/null 2>&1 || useradd --system --user-group --home-dir "$DATA_DIR" --shell /usr/sbin/nologin wealthflow
install -d -o wealthflow -g wealthflow "$DATA_DIR"
install -d "$APP_DIR"

cp "$SRC_DIR"/server/*.mjs "$APP_DIR"/
chown -R root:root "$APP_DIR"
chmod 644 "$APP_DIR"/*.mjs

cat > /etc/systemd/system/wealthflow-api.service <<UNIT
[Unit]
Description=WealthFlow API
After=network.target

[Service]
Type=simple
User=wealthflow
Group=wealthflow
WorkingDirectory=$APP_DIR
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=3000
Environment=DB_PATH=$DATA_DIR/wealthflow.sqlite
ExecStart=/usr/bin/node $APP_DIR/index.mjs
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/nginx/sites-available/wealthflow-api <<NGINX
server {
    listen 80;
    server_name $DOMAIN;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        return 404;
    }
}
NGINX

ln -sfn /etc/nginx/sites-available/wealthflow-api /etc/nginx/sites-enabled/wealthflow-api
nginx -t
systemctl daemon-reload
systemctl enable --now wealthflow-api
systemctl restart nginx

if command -v ufw >/dev/null 2>&1; then
  ufw allow OpenSSH >/dev/null 2>&1 || true
  ufw allow 80/tcp >/dev/null 2>&1 || true
  ufw allow 443/tcp >/dev/null 2>&1 || true
fi

certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$LE_EMAIL" --redirect

systemctl restart wealthflow-api
curl -fsS "https://$DOMAIN/api/health"
echo
echo "API pronta em https://$DOMAIN"
echo "Defina a variável EXPO_PUBLIC_API_URL como https://$DOMAIN no repositório."
