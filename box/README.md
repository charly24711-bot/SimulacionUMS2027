# Box de simulación — instalación y operación

Estación de simulación llave en mano: mini PC + pantalla vertical + auricular + UPS, que arranca directo en el simulador.

## 1. Antes de encender

| Paso | Qué verificar |
|---|---|
| 1 | Mini PC con **Node.js 20+** (ideal 22+ por `node:sqlite`). |
| 2 | `dist/` compilado en la máquina de desarrollo (`npm run build`). |
| 3 | Pantalla conectada y configurada en **vertical** (1920×1080 rotado). |
| 4 | Auricular USB conectado (se detecta como salida de audio). |
| 5 | UPS conectado: PC y monitor a las tomas con batería. |

## 2. BIOS (una sola vez)

| Ajuste | Valor | Por qué |
|---|---|---|
| `Restore on AC Power Loss` | **Power On** | Al girar la llave del mueble, la estación arranca sola |
| `Wake on USB` | Enabled | Permite despertar con el teclado |
| `Boot Mode` | UEFI | Arranque más rápido y seguro |

> La llave de 10 A va **después del UPS**, no antes: si va antes, el UPS alimenta la PC desde la batería y la llave no apaga nada.

## 3. Instalación (una sola vez)

Desde la raíz del proyecto, en la mini PC:

```bash
sudo bash box/install-box.sh
```

El script hace todo: crea el usuario `upms`, copia la aplicación a `/opt/upms`, instala X y Chromium, configura el servidor como servicio, el autologin en `tty1` y el kiosco a pantalla completa.

Después:

```bash
sudo reboot
```

## 4. Verificación

```bash
curl -s http://127.0.0.1:5174/api/health
# {"ok":true,"frontendBuilt":true,"aiEnabled":false,"persistenceReady":true}

systemctl status upms-room        # servidor activo
cat /tmp/upms-kiosk.log           # log del navegador
```

La pantalla debe quedar en el simulador, sin escritorio, sin barra de tareas y sin cursor.

## 5. Operación diaria

| Acción | Cómo |
|---|---|
| **Encender** | Girar la llave del mueble → arranca y entra solo |
| **Apagar** | Apagar desde el sistema y después girar la llave |
| **Cortocircuito de luz** | El UPS sostiene ~30 min; al volver, la PC arranca sola |
| **Alumno termina** | El caso cierra y vuelve a la portada; el siguiente empieza |
| **Cambiar de alumno** | El nombre se ingresa en el modal del estudiante (botón del encabezado) |

## 6. Qué NO hace todavía

- **Auto-reset por inactividad**: si un alumno se va a mitad del caso, queda la pantalla en ese estado. Se resuelve con `F5` desde el teclado o reiniciando con la llave. El reset automático está en la lista de pendientes.
- **Bloqueo de salida del navegador**: el kiosco no tiene barras, pero `Alt+F4` cierra Chromium; el lanzador lo vuelve a abrir en 2 segundos.

## 7. Actualizar el software

En la máquina de desarrollo:

```bash
npm run build
```

Copiar a la estación (pendrive o red) y:

```bash
sudo rsync -a --delete dist/ /opt/upms/dist/
sudo systemctl restart upms-room
```

El kiosco toma la nueva versión al recargar (o al reiniciar).

## 8. Mantenimiento

| Frecuencia | Tarea |
|---|---|
| Semanal | Limpiar pantalla y auricular con alcohol 70 % |
| Mensual | Verificar que el UPS no esté en alarma; revisar el log del kiosco |
| Cada 2–4 años | Cambiar la batería del UPS (12 V 7 Ah) |

## 9. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| Pantalla negra con cursor | Chromium no arrancó | `cat /tmp/upms-kiosk.log` |
| “Frontend no compilado” | Falta `dist/` | Copiar `dist/` y reiniciar el servicio |
| El servidor no responde | Puerto ocupado o Node viejo | `systemctl status upms-room` y `node -v` |
| La pantalla se apaga sola | Falta `xset` | Reinstalar `x11-xserver-utils` |
| Arranca en escritorio | Autologin mal configurado | Revisar `/etc/systemd/system/getty@tty1.service.d/autologin.conf` |

## 10. Instalación en una sala (10 puestos)

El servidor de aula es **una sola máquina**; los puestos son clientes que abren `http://<ip-del-servidor>:5174/`.

- Servidor: N100 16 GB con el mismo `install-box.sh` (sin kiosco).
- Puestos: abren la URL del servidor en Chromium kiosco (`box/kiosk.sh` con `URL=http://192.168.50.10:5174/`).
- Red: switch gigabit, servidor con IP fija, puestos por cable.
- El contenido vive **una vez** en el servidor: los puestos no necesitan disco grande.
