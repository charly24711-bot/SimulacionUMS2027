# Feature: UPMS Simulación Clínica — Fase 1 (MVP Medicina)
Workspace: `c:\ENTORNO LOCAL\SIMULACION 2027`
Branch: `feat/upms-simulacion-fase1`

## Specs
- S1: Editorial immersive web platform inspired by `https://dramonserathvillarreal.com/` ("ANALIZA ESTO QUIERO HACER UN PROYECTO UMS CON ESTAS CARACTERISTICAS PARA LA UNIVERSIDAD"), adapted to the official UPMS Branding System (`#07170e`, `#0d2e1c`, `#1b5e38`, `#c5a059`, `#e2c275`, `#ff2e3b` reserved for clinical alerts/ECG/Sala Roja) with Lenis smooth scroll, persistent header, section rail, and academic disclaimer bar.
- S2: Clinical simulation portal oriented exclusively to Medicine ("portal de simulación clínica multi-cátedra para toda la Facultad en UPMS", "Siempre orientado a Medicina el proyecto"), using the verified official UPMS curriculum in `data/malla-medicina-upms.json` strictly as internal academic blueprint rather than an administrative table in the public UI ("por que pusiste la maya curricular en el sistema" / "si sacalo saca la info que no crresponda").
- S3: Pilot course `MED303` / Primeros Auxilios y Soporte Vital Básico driven by the verified 11-unit official UPMS syllabus (`data/programa-med303-primeros-auxilios.json`), providing structured `#teoria`, `#casos`, `#flashcards` (FSRS spaced repetition linked to simulation mistakes), and `#evaluacion` (UPMS 60% pass rule & 1–5 scale).
- S4: Elevated clinical simulation suite ("BUSCA OTRAS EXPERIENCIAS EN EL AMBITO PARA MEJORAR EL PROYECTO Y LLEVARLO A UN NIVEL SUPERIOR"): `Sala Roja` real-time dynamic physiological engine (live Canvas ECG/SpO2 waveforms, Web Audio alerts, hemodynamic response to time and interventions across 3 critical scenarios) + `Simulador MARCH / XABCDE` trauma protocol simulator.
- S5: Automated INACSL / PEARLS clinical debriefing with second-by-second decision timeline, critical action scoring, error-to-FSRS flashcard push, and printable UPMS Acta PDF with official UPMS emblem (`escudo_upms.png`), plus contextual virtual clinical assistant drawer.

## Tasks
- [x] T1 | S1, S2 | Route: inline (bootstrap config + styles + git baseline) | Commit: ee04529
- [x] T2 | S3, S4, S5 | Route: inline (TDD domain engines: physiology, scenario runner, debriefing, FSRS + Vitest tests) | Commit: ee04529
- [x] T3 | S2, S3, S4 | Route: inline (verified clinical data packs: Sala Roja scenarios, MARCH scenarios, MED303 11-unit content + 14 sem1-2 syllabi) | Commit: ee04529
- [x] T4 | S1, S2, S3 | Route: inline (editorial landing, UPMS dual-malla explorer, MED303 workspace, virtual assistant drawer) | Commit: 700c724
- [x] T5 | S4, S5 | Route: inline (Sala Roja live monitor + Web Audio, MARCH/XABCDE simulator, INACSL/PEARLS debriefing + UPMS PDF Acta + full verification) | Commit: 700c724

## Log
- L1: "https://dramonserathvillarreal.com/ ANALIZA ESTO QUIERO HACER UN PROYECTO UMS CON ESTAS CARACTERISTICAS PARA LA UNIVERSIDAD"
- L2: "Y BUSCA OTRAS EXPERIENCIAS EN EL AMBITO PARA MEJORAR EL PROYECTO Y LLEVARLO A UN NIVEL SUPERIOR SIEMPRE COMENTANDOME TODO"
- L3: "portal de simulación clínica multi-cátedra para toda la Facultad en UPMS?"
- L4: "BUSCA LA MAYA CURRICULAR EN ESTA PC" / "Siempre orientado a Medicina el proyecto"
- L5: "guarda todo esto en la carpeta del proyecto y decime trae la info que necesitas para la construccion o necesitas el contenido de la maya"
- L6: "\\192.168.3.4\Academica\Pedagogica\lromero\UMS-2026 busca aqui la maya curricular" — extracted official Malla Curricular 2026 por Competencias, complete Plan Vigente MED101-MED1106 (10,448h), and official 11-unit MED303 syllabus from TrueNAS.
- L7: "si arranquemos" — authorized Phase 1 MVP construction.
- L8: User supplied official CSV of Malla 2026 (exact hours, HTD/HTI/HTTA, credits, ANEAES breakdown, Pediatría I/II/III) + 1º and 2º semester syllabus ZIP packs (14 PDFs extracted and indexed in `data/programas-sem1-sem2-2026.json`).
- L9: "por que pusiste la maya curricular en el sistema" / "si sacalo saca la info que no crresponda" — removed public Malla Curricular explorer, ANEAES hours/credits metrics, and administrative chart from UI; kept curriculum strictly in `docs/` and `data/` as internal blueprint.
- L10: "si arranquemos pero dame una muestra como se veria primero con la pantalla 3d del paciente" / "tengo la notebook nitro 5 si te parece que va renderizar mejor" / "https://github.com/charly24711-bot/SimulacionUMS2027.git" — implemented interactive Three.js / R3F 3D patient encounter modal across all 11 MED303 units with Spanish TTS, real-time lip-sync, breathing synced to RR, camera presets, and clinical anamnesis; configured GitHub remote `origin`.
- L11: User rejected procedural Three.js mannequin, installed Gemini API plugin, and uploaded 3 reference angles as the patient. Replaced Three.js mannequin with photorealistic 16:9 clinical frame (`u01_paciente_carlos_frame.jpg`) + studio-quality Gemini Spanish TTS voice (`u01_paciente_carlos.wav`) in `PatientVideoStage.tsx`; verified `gemini-omni-1.2-flash` video endpoint returns `RESOURCE_EXHAUSTED` on the current key while `gemini-2.5-flash-preview-tts` succeeded.
- L12: User locked the project North Star: Closed-Loop Clinical Simulation Ecosystem (Body Interact 7-tool clinical workflow in physical UPMS Kiosk Booths + mandatory centralized Backend + Frontend on TrueNAS so professors receive live cohort data immediately after class + student FSRS reinforcement). Documented in `docs/00-CONCEPTO-GUIA-PROYECTO.md` and `docs/04-PROYECTO-INTEGRAL-ESTACION-SIMULACION-UPMS.md`.
