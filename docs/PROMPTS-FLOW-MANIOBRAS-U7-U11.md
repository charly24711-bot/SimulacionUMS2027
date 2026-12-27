# Prompts Google Flow — Maniobras Físicas, Glasgow y Valoraciones SVB (Unidades 7–11)

Generados bajo el estándar [ESTANDAR-PROMPTS-FLOW-UPMS.md](./ESTANDAR-PROMPTS-FLOW-UPMS.md) con perfil económico de créditos y **acciones/encuadres bien diferenciados** respecto al `idle`:
- **Modelo:** `Omni 1.2 Flash` · **Resolución:** `360p` · **Proporción:** `16:9` · **Duración:** `5 s` · **Outputs:** `1 (x1)` → **`5 puntos/clip`** (`25 clips = 125 puntos` totales).
- **Regla estricta:** paciente **100 % solo en escena** (sin manos, estetoscopios, linternas ni médicos entrando al cuadro), sin música ni subtítulos quemados.

---

## Unidad 07 — Andrés Giménez (GCS 15/15 · O4 V5 M6 · Fractura Antebrazo Izquierdo)
**Start Frame:** `public/assets/images/u07_paciente_andres_frame.jpg`

### Lote Glasgow (3 clips · `15 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 3 separate individual video clips in parallel from the exact Start Frame (u07_paciente_andres_frame.jpg). Keep Andrés completely alone in frame with zero doctors, hands, instruments, music, or subtitles.

CLIP 1 — u07_glasgow_ocular.mp4 (Estímulo Ocular O4 — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Andrés's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across his eyes; he squints and blinks briskly against the light, alert and lucid, mouth closed. Silent, alone in frame.

CLIP 2 — u07_glasgow_verbal.mp4 (Estímulo Verbal V5 — Respuesta lúcida orientada):
Medium close-up from the exact Start Frame. Andrés looks directly at the camera, nods slightly, and speaks clearly in Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male, 38 years old, soft palatal "ll"/"y", never Argentine "sh"): "Sí doctor, me llamo Andrés, caí de la escalera de tres metros y estoy en urgencias." Starts speaking at 0.5s, finishes by 4.3s. Alone in frame.

CLIP 3 — u07_glasgow_motor.mp4 (Estímulo Motor M6 — Mano derecha en alto y movilidad de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping his injured forearm steady, Andrés raises his free hand clearly into frame, opens and squeezes his fingers twice showing full motor obedience, then returns it to support his arm. Silent, alone in frame.
```

### Lote Maniobras y Valoraciones (2 clips · `10 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 2 separate individual video clips in parallel from u07_paciente_andres_frame.jpg. Keep Andrés completely alone in frame with zero doctors, hands, splints, music, or subtitles.

CLIP 1 — u07_exam_ausculta.mp4 (Examen cefalocaudal y respiración estable):
From the exact Start Frame, smooth slow push-in toward Andrés's chest and shoulders. Andrés takes two deep, calm, unobstructed breaths showing stable thoracic excursion, then winces mildly while keeping his injured forearm protected. Silent, alone in frame.

CLIP 2 — u07_estudio_toma.mp4 (Evaluación neurovascular distal de dedos):
From the exact Start Frame, Andrés glances down toward his injured hand and gently wiggles his fingers carefully while keeping his wrist completely still to demonstrate intact distal sensation and perfusion, then looks back at the camera. Silent, alone in frame.
```

---

## Unidad 08 — Jorge Vera (GCS 14/15 · O4 V4 M6 · Quemadura en Espacio Cerrado)
**Start Frame:** `public/assets/images/u08_paciente_jorge_frame.jpg`

### Lote Glasgow (3 clips · `15 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 3 separate individual video clips in parallel from u08_paciente_jorge_frame.jpg. Keep Jorge completely alone in frame with zero doctors, hands, instruments, music, or subtitles. No graphic gore.

CLIP 1 — u08_glasgow_ocular.mp4 (Estímulo Ocular O4 — Close-up ojos con irritación por humo):
From the exact Start Frame, smooth push-in to a tight close-up on Jorge's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across his eyes; he squints and blinks against the light with mild smoke-irritated eyes, mouth closed. Silent, alone in frame.

CLIP 2 — u08_glasgow_verbal.mp4 (Estímulo Verbal V4 — Disfonía y leve aturdimiento por humo):
Medium close-up from the exact Start Frame. Jorge looks at the camera with mild smoke-induced confusion and speaks in a noticeably hoarse raspy voice in Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (male, 41 years old, never Argentine "sh"): "Me llamo Jorge... explotó la garrafa, pero estoy medio mareado por tanto humo." Starts speaking at 0.5s, finishes by 4.3s. Alone in frame.

CLIP 3 — u08_glasgow_motor.mp4 (Estímulo Motor M6 — Elevación de mano y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Jorge gently raises one hand into center frame, opens and closes his fingers twice showing clear motor obedience despite discomfort, then lowers it slowly. Silent, alone in frame.
```

### Lote Maniobras y Valoraciones (2 clips · `10 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 2 separate individual video clips in parallel from u08_paciente_jorge_frame.jpg. Keep Jorge completely alone in frame with zero doctors, hands, oxygen masks, music, or subtitles.

CLIP 1 — u08_exam_ausculta.mp4 (Inspección de vía aérea superior y esfuerzo respiratorio):
From the exact Start Frame, smooth slow push-in toward Jorge's neck and upper chest. Jorge swallows with subtle discomfort, takes two slightly strained breaths with restrained coughing reflex while lightly resting his hand near his throat. Silent, alone in frame.

CLIP 2 — u08_estudio_toma.mp4 (Estimación de extensión Wallace y retiro preventivo de joyas):
From the exact Start Frame, Jorge glances down carefully at his reddened forearms and left wrist, lifting his forearms slightly forward in view as if showing the burn area cleanly without touching the skin, then looks back at the camera. Silent, alone in frame.
```

---

## Unidad 09 — Gabriel Acosta (GCS 13/15 · O3 V4 M6 · Anafilaxia Severa Aguda)
**Start Frame:** `public/assets/images/u09_paciente_gabriel_frame.jpg`

### Lote Glasgow (3 clips · `15 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 3 separate individual video clips in parallel from u09_paciente_gabriel_frame.jpg. Keep Gabriel completely alone in frame with zero doctors, hands, instruments, music, or subtitles.

CLIP 1 — u09_glasgow_ocular.mp4 (Estímulo Ocular O3 — Apertura ocular al llamado + luz pupilar):
From the exact Start Frame, smooth push-in to a tight close-up on Gabriel's eyes and upper face. Starting with heavy half-closed eyelids from hypotension, at 1.0s he opens his eyes wider in response to a verbal call and at 2.0s squints against a soft off-camera penlight sweep, mouth closed. Silent, alone in frame.

CLIP 2 — u09_glasgow_verbal.mp4 (Estímulo Verbal V4 — Respuesta confusa con dificultad laríngea):
Medium close-up from the exact Start Frame. Gabriel looks anxiously at the camera and speaks breathlessly with mild hypoxic confusion in Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (young male, 21 years old, never Argentine "sh"): "Me llamo Gabriel... me pusieron un antibiótico y me mareo muchísimo, no sé qué hora es." Starts speaking at 0.5s, finishes by 4.4s. Alone in frame.

CLIP 3 — u09_glasgow_motor.mp4 (Estímulo Motor M6 — Apriete de dedos permaneciendo acostado):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Staying semi-reclined without sitting up, Gabriel raises his free hand into center frame, opens and squeezes his fingers twice showing clear obedience despite weakness, then lowers it slowly. Silent, alone in frame.
```

### Lote Maniobras y Valoraciones (2 clips · `10 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 2 separate individual video clips in parallel from u09_paciente_gabriel_frame.jpg. Keep Gabriel completely alone in frame with zero doctors, hands, syringes, music, or subtitles.

CLIP 1 — u09_exam_ausculta.mp4 (Valoración de estridor laríngeo y broncoespasmo):
From the exact Start Frame, smooth slow push-in toward Gabriel's neck and upper chest. Gabriel breathes visibly fast and labored with tense neck muscles and anxious eyes, keeping one hand lightly near his upper chest. Silent, alone in frame.

CLIP 2 — u09_estudio_toma.mp4 (Inspección cutánea de urticaria y monitoreo hemodinámico):
From the exact Start Frame, Gabriel glances briefly toward the blurred vital signs monitor behind him and slightly turns his forearm upward to show faint skin redness, breathing rapidly with worried eyes back on camera. Silent, alone in frame.
```

---

## Unidad 10 — Camila Rojas (GCS 15/15 · O4 V5 M6 · Período Expulsivo 38 Semanas)
**Start Frame:** `public/assets/images/u10_paciente_camila_frame.jpg`

### Lote Glasgow (3 clips · `15 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 3 separate individual video clips in parallel from u10_paciente_camila_frame.jpg. Keep Camila completely alone in frame with zero doctors, midwives, hands, instruments, music, or subtitles.

CLIP 1 — u10_glasgow_ocular.mp4 (Estímulo Ocular O4 — Close-up ojos alerta y colaboradora):
From the exact Start Frame, smooth push-in to a tight close-up on Camila's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across her eyes; she blinks calmly and alertly against the light, mouth closed. Silent, alone in frame.

CLIP 2 — u10_glasgow_verbal.mp4 (Estímulo Verbal V5 — Respuesta orientada y clara):
Medium close-up from the exact Start Frame. Camila looks directly at the camera with calm focus and speaks clearly in Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (female, 27 years old, soft palatal "ll"/"y", never Argentine "sh"): "Sí doctor, me llamo Camila, estoy de treinta y ocho semanas y rompí bolsa hace veinte minutos." Starts speaking at 0.5s, finishes by 4.4s. Alone in frame.

CLIP 3 — u10_glasgow_motor.mp4 (Estímulo Motor M6 — Mano en alto y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping one hand gently on her pregnant abdomen, Camila raises her other hand clearly into frame, opens and squeezes her fingers twice showing full motor obedience, then lowers it calmly. Silent, alone in frame.
```

### Lote Maniobras y Valoraciones (2 clips · `10 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 2 separate individual video clips in parallel from u10_paciente_camila_frame.jpg. Keep Camila completely alone in frame with zero doctors, hands, instruments, music, or subtitles.

CLIP 1 — u10_exam_ausculta.mp4 (Control respiratorio y dinámica uterina):
From the exact Start Frame, smooth slow push-in toward Camila's shoulders and upper torso. She takes two deep, paced, controlled breaths through a contraction with calm determination and steady gaze at the camera. Silent, alone in frame.

CLIP 2 — u10_estudio_toma.mp4 (Posicionamiento lateral izquierdo preventivo aortocava):
From the exact Start Frame, Camila gently shifts her upper torso and pillow slightly toward her left side, exhaling with noticeable comfort and looking reassured toward the camera. Silent, alone in frame.
```

---

## Unidad 11 — Ramón Paredes (GCS 15/15 · O4 V5 M6 · Trauma Cervical en Bloque)
**Start Frame:** `public/assets/images/u11_paciente_ramon_frame.jpg`

### Lote Glasgow (3 clips · `15 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 3 separate individual video clips in parallel from u11_paciente_ramon_frame.jpg. Keep Ramón completely alone in frame with his head and neck 100% IMMOBILIZED inside the cervical collar in EVERY clip (NEVER nod or shake head). Zero doctors, hands, instruments, music, or subtitles.

CLIP 1 — u11_glasgow_ocular.mp4 (Estímulo Ocular O4 — Close-up ojos con cuello inmóvil):
From the exact Start Frame, smooth push-in to a tight close-up on Ramón's eyes looking straight upward. At 1.5s, a soft warm off-camera penlight sweeps across his eyes; he squints and blinks clearly while keeping his head 100% still in the collar, mouth closed. Silent, alone in frame.

CLIP 2 — u11_glasgow_verbal.mp4 (Estímulo Verbal V5 — Respuesta lúcida sin mover la cabeza):
Medium close-up from the exact Start Frame. Keeping his head and neck 100% still inside the cervical collar, Ramón speaks clearly in Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (male, 45 years old, soft palatal "ll"/"y", never Argentine "sh"): "Sí doctor, me llamo Ramón, me caí del techo y me quedo quieto sin mover el cuello." Starts speaking at 0.5s, finishes by 4.3s. Alone in frame.

CLIP 3 — u11_glasgow_motor.mp4 (Estímulo Motor M6 — Movilidad distal cuidadosa sin mover el cuello):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping his head, neck, and shoulders 100% immobilized flat on the backboard, Ramón carefully lifts only his right hand slightly into view and opens and closes his fingers twice showing obedient motor response despite tingling, then rests it flat again. Silent, alone in frame.
```

### Lote Maniobras y Valoraciones (2 clips · `10 puntos`)
```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s | Outputs: 1 (x1)
Generate 2 separate individual video clips in parallel from u11_paciente_ramon_frame.jpg. Keep Ramón completely alone in frame with his head and neck 100% immobilized inside the cervical collar. Zero doctors, hands, instruments, music, or subtitles.

CLIP 1 — u11_exam_ausculta.mp4 (Evaluación ventilatoria diafragmática C3–C5):
From the exact Start Frame, smooth slow push-in toward Ramón's chest and cervical collar. Keeping his head completely immobilized, he takes two steady, symmetrical, unobstructed breaths showing intact diaphragmatic breathing. Silent, alone in frame.

CLIP 2 — u11_estudio_toma.mp4 (Verificación de sensibilidad distal y estabilidad hemodinámica):
From the exact Start Frame, keeping his head straight upward in the collar without moving his neck, Ramón subtly flexes his fingers against the stretcher surface to check sensation, exhales calmly, and holds attentive gaze at the camera. Silent, alone in frame.
```
