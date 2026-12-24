# UPMS Simulación Clínica — Carrera de Medicina (Filial Ciudad del Este)

Plataforma institucional de simulación clínica, entrenamiento médico interactivo y debriefing automatizado bajo estándar **INACSL / PEARLS** para la **Universidad Privada María Serrana (UPMS)**.

> **Documento Rector (leer primero):** [docs/00-CONCEPTO-GUIA-PROYECTO.md](docs/00-CONCEPTO-GUIA-PROYECTO.md) — define el **Ecosistema de Bucle Cerrado UPMS** (Cabina Kiosco → Backend centralizado TrueNAS → Tablero Docente en tiempo real al cierre de clase + Refuerzo personalizado FSRS).  
> **Especificación Integral:** [docs/04-PROYECTO-INTEGRAL-ESTACION-SIMULACION-UPMS.md](docs/04-PROYECTO-INTEGRAL-ESTACION-SIMULACION-UPMS.md)

## Módulos Incluidos (Fase 1)
- **Portada Editorial Inmersiva UPMS:** Scroll suave (`Lenis`), identidad institucional UPMS (`#07170e`, `#0d2e1c`, `#1b5e38`, `#c5a059`) y acento clínico de emergencia (`#ff2e3b`) reservado para *Sala Roja*.
- **Cátedra Piloto `MED303` Primeros Auxilios / SVB:** 11 unidades oficiales de UPMS (`#teoria`), casos clínicos razonados (`#casos`), repetición espaciada FSRS vinculada a errores de simulación (`#flashcards`) y evaluación oficial con escala UPMS 1–5 (mínimo 60%).
- **Escena Clínica del Paciente con IA y Voz Humana:** Fotograma fotorrealista / soporte para video HD `.mp4` (Google Flow / Veo) + entrevista libre con **Gemini** + voz de estudio en español (**Gemini TTS**) mediante proxy seguro en `server/api-proxy.mjs`.
- **Sala Roja en Vivo + Simulador MARCH / XABCDE:** Motor fisiológico dinámico en tiempo real, monitor multiparamétrico Canvas 60fps (ECG + pletismografía SpO2) y audio QRS/alarmas Web Audio.
- **Debriefing INACSL / PEARLS + Acta PDF UPMS:** Línea de tiempo segundo a segundo, acciones críticas logradas/omitidas y exportación imprimible a PDF con escudo UPMS.

## Cómo Continuar Desde Otra PC (ej. Notebook Nitro 5)

```bash
git clone https://github.com/charly24711-bot/SimulacionUMS2027.git
cd SimulacionUMS2027
npm install
```

1. Copie `.env.example` a `.env.local` y coloque su `GEMINI_API_KEY` (el archivo `.env.local` está en `.gitignore` y nunca se sube a GitHub).
2. Levante todo con **un solo comando** (recomendado):
   ```bash
   npm run start:local
   ```
   Esto arranca en la misma terminal el proxy seguro (puerto `5174`) y la interfaz Vite (puerto `5173`), y cierra ambos con `Ctrl+C`.
3. Abra `http://localhost:5173/` en el navegador.

### Modo manual (dos terminales, si preferís ver los logs separados)
```bash
npm run proxy   # Terminal 1 — proxy de chat IA, voz, actas y monitoreo docente
npm run dev     # Terminal 2 — interfaz web
```

## Modo Sala / Box (sin IA, un solo proceso)

Es el modo de producción para una estación o una sala de simulación. **No requiere Vite, ni internet, ni clave de API**: el mismo proceso sirve el frontend compilado y la API, y el paciente responde desde el **banco curado** (clic sobre preguntas con audio pregrabado).

```bash
npm run box        # compila y levanta todo en el puerto 5174
```

- Abrir `http://localhost:5174/` (o `http://<ip-del-servidor>:5174/` desde los puestos de la sala).
- La IA queda **desactivada por defecto** (`AI_ENABLED=false`). Para habilitarla, agregar `AI_ENABLED=true` en `.env.local` junto a `GEMINI_API_KEY`; el endpoint `/api/patient/chat` responde `503` mientras esté desactivada.
- `/api/health` informa `frontendBuilt`, `aiEnabled` y `persistenceReady` — sirve como pantalla de estado del servidor de sala.
- Soporta `Range` para video/audio, así que los clips pueden reproducirse y buscar posición sin servidor adicional.

## Box de simulación (estación llave en mano)

La carpeta [box/](box/README.md) tiene todo para convertir una mini PC en una estación que arranca directo en el simulador:

| Archivo | Qué hace |
|---|---|
| `box/install-box.sh` | Instalador completo (usuario, X mínimo, Chromium, servicios, autologin) |
| `box/upms-room.service` | Servicio del servidor de sala |
| `box/kiosk.sh` | Lanzador del navegador en pantalla completa, con reinicio automático |
| `box/README.md` | BIOS, operación diaria, mantenimiento y problemas frecuentes |

```bash
sudo bash box/install-box.sh   # en la mini PC, con dist/ ya compilado
sudo reboot
```


## Trazabilidad y exportación de datos

Cada registro que se guarda queda sellado con **estudio**, **versión del módulo**, **versión del instrumento**, **versión de la app** y **momento de recepción**. Sin eso, los datos no son auditables.

| Endpoint | Devuelve |
|---|---|
| `GET /api/export/recognition.csv` | Informes de reconocimiento (anamnesis + hallazgos) |
| `GET /api/export/sessions.csv` | Actas INACSL/PEARLS |
| `GET /api/export/dictionary?dataset=recognition` | Diccionario de datos (JSON) |
| `GET /api/health` | Incluye `trace` con las versiones vigentes |

Variables en `.env.local`:

```env
STUDY_ID=estudio-2027-01
INSTRUMENT_VERSION=1.0.0
MODULE_VERSIONS=1:1.0.0,2:1.0.0,3:1.0.0
```

Diccionario completo de columnas: [docs/DICCIONARIO-DATOS.md](docs/DICCIONARIO-DATOS.md).

## Agregar Videos MP4 (Google Flow / Veo)
Guarde el archivo descargado en `public/assets/videos/u01_triaje_paciente.mp4` y configure `videoUrl: '/assets/videos/u01_triaje_paciente.mp4'` en `src/data/scenes/patientScenes.ts`.

## Pruebas y Compilación
```bash
npm run typecheck
npm test
npm run build
```
