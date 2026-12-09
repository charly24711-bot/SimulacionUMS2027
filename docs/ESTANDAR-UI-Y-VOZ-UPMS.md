# Estándar Fijo de UI, Cabina 22" y Voces — UPMS Simulación Clínica (`SIMULACION 2027`)

Coordenadas y reglas congeladas para mantener coherencia visual, técnica y de costos en todo el proyecto:

---

## 1. Geometría y Pantalla Objetivo (Cabina de Mesa 22" Vertical)
- **Resolución objetivo:** `1080 × 1920` (orientación `portrait`, relación **`9:16`**).
- **Vista previa en notebook:** botón **`22" 9:16`** en [GlobalHeader.tsx](file:///c:/ENTORNO%20LOCAL/SIMULACION%202027/src/presentation/components/GlobalHeader.tsx) con marco `.upms-kiosk-preview-shell` en [index.css](file:///c:/ENTORNO%20LOCAL/SIMULACION%202027/src/index.css).
- **Breakpoints:** las grillas lado a lado se activan recién en `xl:` (`1280px+`) para no dividir en columnas estrechas la pantalla vertical de `1080px`.
- **Posicionamiento fijo en `9:16`:** barra `EDUCATIVO` y Doctor flotante (con botón `Esconder`) usan `position: absolute` dentro del contenedor `relative` en modo `kioskPortraitPreview` para permanecer siempre en el borde inferior sin flotar sobre tarjetas.
- **Auto-posicionamiento:** cada cambio de ruta o módulo ejecuta `scrollModuleToTop()` en [App.tsx](file:///c:/ENTORNO%20LOCAL/SIMULACION%202027/src/App.tsx).

---

## 2. Diseño Minimalista de 3 Zonas (`PatientEncounterModal`)
1. **Zona 1 (Arriba):** header compacto (`min-w-0` sin recortar `X` ni `Guía`) + video `16:9` limpio (`max-h-[36vh]` en vertical) con subtítulo flotante en `bottom-12`.
2. **Zona 2 (Medio):** tira de monitor en vivo (`VitalMonitorCanvas compact`) + 4 valores grandes (`FC`, `PA`, `SpO₂`, `FR`).
3. **Zona 3 (Abajo):** solo la herramienta activa a la vez + barra inferior de 5 íconos (`Diálogo`, `Físico`, `Glasgow`, `Estudios`, `Dx`) + botón de transición **`Siguiente: <Paso> →`** + **`Ir a Sala Roja / MARCH`**.

---

## 3. Estándar de Voces (Cero Voz Robótica de Navegador)
- **Doctor Guía y Médico Tratante (MP3 de estudio):** siempre **`edge-tts`** con **`es-MX-JorgeNeural`** (masculino) y **`es-MX-DaliaNeural`** (femenino), guardados como `.mp3` en `public/assets/audio/` (`guide_*.mp3`, `guide_step_*.mp3`, `guide_sim_*.mp3`).
- **Prohibido usar `window.speechSynthesis`** en guías principales porque suena robótica y entrecortada.
- **Pacientes en Google Flow:** español paraguayo natural de Ciudad del Este (`Omni 1.2 Flash · 360p · 16:9 · 5 s` para maniobras/Glasgow; paciente siempre solo en escena).

---

## 4. Mueble Físico Kiosco (Especificación Acordada)
- **Material:** MDF fino (`10–12 mm`) blanco mate laqueado, liviano (~`11 cm` de profundidad).
- **Frente:** monitor táctil de 22" en vertical (`9:16`) + bandeja retráctil delgada delantera para teclado/touchpad.
- **Costado derecho:** únicamente gancho cargador magnético/USB-C para auriculares inalámbricos (lados lisos sin puertas).
- **Atrás:** puerta trasera de acceso a mini-PC embutida + transmisor HDMI inalámbrico trasero.
