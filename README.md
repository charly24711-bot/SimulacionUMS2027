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
2. Abra **dos terminales** dentro de la carpeta del proyecto:
   - Terminal 1 (proxy seguro de chat IA y voz humana):
     ```bash
     npm run proxy
     ```
   - Terminal 2 (interfaz web):
     ```bash
     npm run dev
     ```
3. Abra `http://localhost:5173/` en el navegador.

## Agregar Videos MP4 (Google Flow / Veo)
Guarde el archivo descargado en `public/assets/videos/u01_triaje_paciente.mp4` y configure `videoUrl: '/assets/videos/u01_triaje_paciente.mp4'` en `src/data/scenes/patientScenes.ts`.

## Pruebas y Compilación
```bash
npm run typecheck
npm test
npm run build
```
