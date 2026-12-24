#!/usr/bin/env bash
# UPMS — Instalador de la estación de simulación (perfil kiosco, Ubuntu/Debian).
#
# Uso, desde la raíz del proyecto:
#   sudo bash box/install-box.sh
#
# Deja la máquina arrancando directo en el simulador, a pantalla completa,
# sin escritorio ni acceso al sistema operativo para el alumno.
set -euo pipefail

APP_SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DST="/opt/upms"
KIOSK_USER="upms"
PORT="5174"

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!! %s\033[0m\n' "$*"; }

if [ "$(id -u)" -ne 0 ]; then
  echo "Ejecutá este script con sudo:  sudo bash box/install-box.sh" >&2
  exit 1
fi

log "1/9 · Verificando prerrequisitos"
command -v node >/dev/null || { echo "Falta Node.js (>= 20). Instalalo y volvé a correr."; exit 1; }
NODE_BIN="$(command -v node)"
NODE_MAJOR="$("$NODE_BIN" -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Node $NODE_MAJOR no sirve: se necesita 20 o superior (node:sqlite requiere 22+)." >&2
  exit 1
fi
[ -f "$APP_SRC/dist/index.html" ] || {
  echo "Falta dist/. Compilá primero en la máquina de desarrollo:  npm run build" >&2
  exit 1
}

log "2/9 · Creando usuario de kiosco ($KIOSK_USER)"
if ! id "$KIOSK_USER" >/dev/null 2>&1; then
  useradd -m -s /bin/bash "$KIOSK_USER"
  passwd -d "$KIOSK_USER" >/dev/null 2>&1 || true
fi

log "3/9 · Copiando la aplicación a $APP_DST"
mkdir -p "$APP_DST"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete \
    --exclude '.git' --exclude 'maquetas' --exclude 'motion-3d' \
    --exclude '*.mp4' --exclude 'presentacion-*' \
    "$APP_SRC/" "$APP_DST/"
else
  cp -a "$APP_SRC/." "$APP_DST/"
fi
chown -R "$KIOSK_USER":"$KIOSK_USER" "$APP_DST"

log "4/9 · Instalando dependencias del sistema (X mínimo + Chromium)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y --no-install-recommends \
  xserver-xorg xinit x11-xserver-utils curl \
  chromium fonts-liberation unclutter >/dev/null
apt-get install -y --no-install-recommends openbox >/dev/null 2>&1 || true

log "5/9 · Instalando el servicio del servidor de sala"
install -m 0644 "$APP_SRC/box/upms-room.service" /etc/systemd/system/upms-room.service
sed -i "s#ExecStart=/usr/bin/node#ExecStart=$NODE_BIN#" /etc/systemd/system/upms-room.service
sed -i "s#Environment=API_PROXY_PORT=5174#Environment=API_PROXY_PORT=$PORT#" /etc/systemd/system/upms-room.service
systemctl daemon-reload
systemctl enable upms-room.service

log "6/9 · Configurando autologin en tty1"
install -d /etc/systemd/system/getty@tty1.service.d
cat > /etc/systemd/system/getty@tty1.service.d/autologin.conf <<EOF
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin $KIOSK_USER --noclear %I \$TERM
EOF
systemctl daemon-reload

log "7/9 · Configurando la sesión X del kiosco"
install -m 0755 "$APP_SRC/box/kiosk.sh" "$APP_DST/box/kiosk.sh"
chown -R "$KIOSK_USER":"$KIOSK_USER" "$APP_DST/box"

cat > "/home/$KIOSK_USER/.xinitrc" <<'EOF'
#!/bin/sh
exec /opt/upms/box/kiosk.sh
EOF
chmod +x "/home/$KIOSK_USER/.xinitrc"

if ! grep -q 'upms-kiosk' "/home/$KIOSK_USER/.bash_profile" 2>/dev/null; then
  cat >> "/home/$KIOSK_USER/.bash_profile" <<'EOF'

# UPMS: arrancar el kiosco al iniciar sesión en tty1
if [ -z "$DISPLAY" ] && [ "$(tty)" = "/dev/tty1" ]; then
  exec startx -- -nocursor
fi
EOF
fi
chown "$KIOSK_USER":"$KIOSK_USER" "/home/$KIOSK_USER/.xinitrc" "/home/$KIOSK_USER/.bash_profile" 2>/dev/null || true

log "8/9 · Ajustes de energía y arranque"
# Que el botón de encendido no apague de un toque durante la clase (opcional)
cat > /etc/systemd/logind.conf.d/upms.conf <<'EOF'
[Login]
HandlePowerKey=poweroff
HandleSuspendKey=ignore
HandleHibernateKey=ignore
EOF
systemctl restart systemd-logind || true

# Sin suspensión automática
systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1 || true

log "9/9 · Listo"
cat <<EOF

────────────────────────────────────────────────────────────
 Estación instalada.

  Servidor:  systemctl status upms-room
  Kiosco:    se abre solo al iniciar sesión en tty1
  Log:       /tmp/upms-kiosk.log
  URL local: http://127.0.0.1:$PORT/

 Pasos manuales que quedan:

  1. BIOS de la mini PC:  Restore on AC Power Loss = Power On
  2. Reiniciar:           sudo reboot
  3. Verificar:           curl -s http://127.0.0.1:$PORT/api/health

 Actualización del software (después de un cambio):
  sudo rsync -a --delete dist/ $APP_DST/dist/
  sudo systemctl restart upms-room

────────────────────────────────────────────────────────────
EOF
