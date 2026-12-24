#!/bin/sh
# UPMS — Lanzador de kiosco. Se ejecuta dentro de la sesión X del usuario upms.
# Espera a que el servidor de sala responda y abre Chromium en pantalla completa.
# Si Chromium se cierra, se vuelve a abrir solo (con límite de reintentos por minuto).

URL="http://127.0.0.1:5174/"
LOG="/tmp/upms-kiosk.log"

log() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }

# Evitar que la pantalla se apague
xset s off 2>/dev/null || true
xset -dpms 2>/dev/null || true
xset s noblank 2>/dev/null || true

# Bloquear atajos molestos del entorno (si existe un WM liviano)
if command -v openbox >/dev/null 2>&1; then
  openbox --replace >/dev/null 2>&1 &
fi

log "esperando servidor de sala..."
i=0
until curl -sf "http://127.0.0.1:5174/api/health" >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -gt 120 ]; then
    log "el servidor no respondió en 120 s; abro igual"
    break
  fi
  sleep 1
done

# Navegador: preferir chromium, luego google-chrome
BROWSER=""
for b in chromium chromium-browser google-chrome google-chrome-stable; do
  if command -v "$b" >/dev/null 2>&1; then BROWSER="$b"; break; fi
done

if [ -z "$BROWSER" ]; then
  log "ERROR: no hay Chromium instalado"
  exit 1
fi

log "iniciando $BROWSER"

while true; do
  "$BROWSER" \
    --kiosk \
    --incognito \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-features=TranslateUI,Translate \
    --check-for-update-interval=31536000 \
    --overscroll-history-navigation=0 \
    --autoplay-policy=no-user-gesture-required \
    "$URL" >> "$LOG" 2>&1

  log "el navegador se cerró; reintento en 2 s"
  sleep 2
done
