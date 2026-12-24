# Prompts Google Flow — Maniobras Físicas, Glasgow y Valoraciones SVB (Unidades 4–6)

Generados bajo el estándar [ESTANDAR-PROMPTS-FLOW-UPMS.md](./ESTANDAR-PROMPTS-FLOW-UPMS.md) con perfil económico de créditos y **acciones/encuadres bien diferenciados** para que ningún clip parezca igual al `idle`:
- **Modelo:** `Omni 1.2 Flash` · **Resolución:** `360p` · **Proporción:** `16:9` · **Duración:** `5 s`
- **Start Frame obligatorio:** la imagen base `16:9` de cada paciente (`u04_paciente_diego_frame.jpg` / `u05_paciente_elena_frame.jpg` / `u06_paciente_carlos_frame.jpg`).
- **Regla estricta:** paciente **100 % solo en escena** (sin manos, estetoscopios, linternas ni médicos entrando al cuadro), sin música ni subtítulos quemados.

---

## Lote Glasgow Dedicado — Unidad 04 Diego Villalba (GCS 14–15 · Lúcido con Mareo)
Start Frame: `public/assets/images/u04_paciente_diego_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Diego completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u04_glasgow_ocular.mp4 (Estímulo Ocular — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Diego's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across his eyes; he squints and blinks clearly against the light with pale fatigue, keeping his mouth closed. Silent, alone in frame.

CLIP 2 — u04_glasgow_verbal.mp4 (Estímulo Verbal — Respuesta orientada):
Medium close-up from the exact Start Frame. Diego looks directly at the camera, nods slightly, and speaks clearly in Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (soft palatal "ll" and "y", warm natural rhythm, never robotic): "Sí doctor, me llamo Diego, estoy en el taller y me corté el muslo con la amoladora." Starts speaking at 0.5s, finishes by 4.3s. Alone in frame.

CLIP 3 — u04_glasgow_motor.mp4 (Estímulo Motor — Mano izquierda en alto y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping his right hand pressed firmly on the cloth over his thigh, Diego clearly raises his left hand up into the center of the frame, opens and squeezes his fingers twice to show full motor obedience, then returns it to the cloth. Silent, alone in frame.
```

## Lote Maniobras y Valoraciones — Unidad 04 Diego Villalba
Start Frame: `public/assets/images/u04_paciente_diego_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 2 separate individual video clips in parallel using the exact Start Frame image. Keep Diego completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. No graphic gore.

CLIP 1 — u04_exam_ausculta.mp4 (Chequeo respiración / vía aérea libre y foco de hemorragia):
From the exact Start Frame, smooth slow push-in toward Diego's chest and shoulders. Diego takes two clear steady breaths showing unobstructed airflow, winces slightly from thigh pain while pressing down firmly on the cloth rag, and looks steadily at the camera. Silent, alone in frame.

CLIP 2 — u04_estudio_toma.mp4 (Valoración de perfusión y llenado capilar):
From the exact Start Frame, Diego glances briefly down toward his right thigh and foot, then extends his pale left hand slightly forward toward the lower foreground as if showing cold clammy fingers for capillary refill check, then returns his hand calmly. Silent, alone in frame.
```

---

## Lote Glasgow Dedicado — Unidad 05 Elena Duarte (GCS 15 → Pródromo Inestable)
Start Frame: `public/assets/images/u05_paciente_elena_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Elena completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u05_glasgow_ocular.mp4 (Estímulo Ocular — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Elena's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across her eyes; she squints and blinks briskly against the light with anxious fatigue, mouth closed. Silent, alone in frame.

CLIP 2 — u05_glasgow_verbal.mp4 (Estímulo Verbal — Respuesta orientada pero agitada):
Medium close-up from the exact Start Frame. Elena looks directly at the camera with strained breath and speaks clearly in Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (soft palatal "ll" and "y", warm natural rhythm, never robotic): "Sí doctor, me llamo Elena, estoy en el consultorio y me aprieta mucho el pecho." Starts speaking at 0.5s, finishes by 4.3s, right hand on sternum. Alone in frame.

CLIP 3 — u05_glasgow_motor.mp4 (Estímulo Motor — Mano izquierda en alto y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping her right hand resting on her chest, Elena clearly raises her left hand into frame, opens and squeezes her fingers twice to show full motor obedience, then lowers it slowly. Silent, alone in frame.
```

## Lote Maniobras y Valoraciones — Unidad 05 Elena Duarte
Start Frame: `public/assets/images/u05_paciente_elena_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 2 separate individual video clips in parallel using the exact Start Frame image. Keep Elena completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles.

CLIP 1 — u05_exam_ausculta.mp4 (Valoración respiratoria y dolor precordial):
From the exact Start Frame, smooth slow push-in toward Elena's chest and shoulders. Elena tries to take a deeper breath, visibly tightens her right hand slightly against her sternum with a subtle wince, and shifts to short careful breaths. Silent, alone in frame.

CLIP 2 — u05_estudio_toma.mp4 (Valoración de signos vitales y mirada hacia el DEA):
From the exact Start Frame, Elena glances briefly to her right toward the blurred AED cabinet on the wall behind her, exhales anxiously, and turns her eyes back to the camera keeping her shoulders steady. Silent, alone in frame.
```

---

## Lote Glasgow Dedicado — Unidad 06 Carlos Méndez (GCS 13/15 · O3 V4 M6 Hipóxico)
Start Frame: `public/assets/images/u06_paciente_carlos_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Carlos completely alone in frame with his head completely immobilized in the cervical collar, zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u06_glasgow_ocular.mp4 (Estímulo Ocular O3 — Apertura ocular al llamado + luz pupilar):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Carlos's eyes and upper face. Starting with slightly heavy drooping eyelids, at 1.0s he visibly opens his eyes wider in response to a verbal call, and at 2.0s squints and blinks against a soft off-camera penlight sweep, head completely still in the collar. Silent, alone in frame.

CLIP 2 — u06_glasgow_verbal.mp4 (Estímulo Verbal V4 — Respuesta confusa leve):
Medium close-up from the exact Start Frame. Keeping his head completely still in the cervical collar, Carlos looks at the camera with mild hypoxic confusion and speaks breathlessly in Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (soft palatal "ll" and "y", warm natural rhythm, never robotic): "Me llamo Carlos... choqué el auto, pero no me acuerdo bien qué hora es ni dónde quedé." Starts speaking at 0.5s, finishes by 4.4s. Alone in frame.

CLIP 3 — u06_glasgow_motor.mp4 (Estímulo Motor M6 — Mano en alto sin mover el cuello):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping his head and neck completely still inside the cervical collar, Carlos raises his left hand into the center of the frame, opens and squeezes his fingers twice showing clear motor obedience despite fatigue, then lowers his hand slowly. Silent, alone in frame.
```

## Lote Maniobras y Valoraciones — Unidad 06 Carlos Méndez
Start Frame: `public/assets/images/u06_paciente_carlos_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 2 separate individual video clips in parallel using the exact Start Frame image. Keep Carlos completely alone in frame with his head completely immobilized in the cervical collar, zero doctors, hands, instruments, music, or burned-in subtitles.

CLIP 1 — u06_exam_ausculta.mp4 (Inspección torácica — respiración asimétrica y esfuerzo):
From the exact Start Frame, smooth slow push-in toward Carlos's upper chest and shoulders. Keeping his head still in the collar, Carlos takes rapid, visibly labored shallow breaths with subtle asymmetric effort on his right chest and strained neck muscles. Silent, alone in frame.

CLIP 2 — u06_estudio_toma.mp4 (Oximetría y monitoreo en trauma):
From the exact Start Frame, keeping his head straight inside the cervical collar, Carlos shifts his eyes slightly toward the blurred vital signs monitor on the left, takes two fast shallow breaths with tired eyes, and looks back toward the camera. Silent, alone in frame.
```
