# Prompts Google Flow — Maniobras Físicas, Glasgow y Toma de Estudios (Unidades 1–3)

Generados bajo el estándar [ESTANDAR-PROMPTS-FLOW-UPMS.md](./ESTANDAR-PROMPTS-FLOW-UPMS.md) con perfil económico de créditos y **acciones/encuadres bien diferenciados** para que ningún clip parezca igual al `idle`:
- **Modelo:** `Omni 1.2 Flash` · **Resolución:** `360p` · **Proporción:** `16:9` · **Duración:** `5 s`
- **Start Frame obligatorio:** la imagen base `16:9` de cada paciente (`u01_paciente_carlos_frame.jpg` / `u02_paciente_lucas_frame.jpg` / `u03_paciente_sofia_frame.jpg`).
- **Regla estricta:** el paciente siempre está **solo en escena** (sin manos, estetoscopios, linternas ni médicos entrando al cuadro), sin música ni subtítulos quemados.

---

## Lote Glasgow Dedicado — Unidad 01 Mateo (3 Estímulos Bien Distintos)
Start Frame: `public/assets/images/u01_paciente_carlos_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Mateo completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u01_glasgow_ocular.mp4 (Estímulo Ocular — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Mateo's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across his eyes; he clearly squints, blinks briskly against the light, and keeps his mouth closed and hands down. Silent, alone in frame.

CLIP 2 — u01_glasgow_verbal.mp4 (Estímulo Verbal — Respuesta hablada orientada):
Medium close-up from the exact Start Frame. Mateo looks directly at the camera, nods attentively, and speaks clearly in natural Paraguayan Spanish (Ciudad del Este accent, soft palatal ll/y): "Sí doctor, estoy en urgencias, me llamo Mateo y sé bien lo que pasó." Starts speaking at 0.5s, finishes by 4.2s, hands resting still. Alone in frame.

CLIP 3 — u01_glasgow_motor.mp4 (Estímulo Motor — Mano en alto y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Mateo looks toward the camera, clearly raises his right arm and hand high up into the center of the frame, opens and firmly squeezes his fingers twice to show full motor obedience, then lowers his hand calmly. Silent, alone in frame.
```

## Lote Glasgow Dedicado — Unidad 02 Lucas Ferreira (GCS 14/15 · Confuso Leve)
Start Frame: `public/assets/images/u02_paciente_lucas_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Lucas completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u02_glasgow_ocular.mp4 (Estímulo Ocular — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Lucas's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across his eyes; he squints and blinks briskly against the light with mild trauma fatigue, keeping his mouth closed and head still. Silent, alone in frame.

CLIP 2 — u02_glasgow_verbal.mp4 (Estímulo Verbal — Respuesta confusa leve V4):
Medium close-up from the exact Start Frame. Lucas looks at the camera with mild dazed confusion and speaks clearly in natural Paraguayan Spanish (Ciudad del Este accent, soft palatal ll/y): "Me llamo Lucas... no me acuerdo bien qué día es hoy ni hacia dónde iba en la moto." Starts speaking at 0.5s, finishes by 4.3s, head resting still. Alone in frame.

CLIP 3 — u02_glasgow_motor.mp4 (Estímulo Motor — Mano en alto sin mover el cuello):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Keeping his head and neck completely still, Lucas clearly raises his right hand high up into the center of the frame, opens and firmly squeezes his fingers twice to show full motor obedience, then lowers his hand calmly. Silent, alone in frame.
```

## Lote Glasgow Dedicado — Unidad 03 Sofía Galeano (GCS 15/15 · Lúcida)
Start Frame: `public/assets/images/u03_paciente_sofia_frame.jpg`

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel from the exact Start Frame. Keep Sofía completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip unmistakably different.

CLIP 1 — u03_glasgow_ocular.mp4 (Estímulo Ocular — Close-up ojos + destello de linterna):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Sofía's eyes and upper face. At 1.5s, a soft warm off-camera penlight beam sweeps across her eyes; she squints and blinks briskly against the light while staying alert, mouth closed, hands down. Silent, alone in frame.

CLIP 2 — u03_glasgow_verbal.mp4 (Estímulo Verbal — Respuesta orientada V5):
Medium close-up from the exact Start Frame. Sofía looks directly at the camera, nods attentively, and speaks clearly in natural Paraguayan Spanish (Ciudad del Este accent, soft palatal ll/y): "Sí doctor, me llamo Sofía, estoy en el accidente y vi los cables caídos cerca del auto." Starts speaking at 0.5s, finishes by 4.3s, hands still. Alone in frame.

CLIP 3 — u03_glasgow_motor.mp4 (Estímulo Motor — Mano derecha en alto y apriete de dedos):
Medium shot from the exact Start Frame (camera stays wide, no face zoom). Sofía looks toward the camera, clearly raises her right arm and hand high up into the center of the frame, opens and firmly squeezes her fingers twice to show full motor obedience, then lowers her hand calmly. Silent, alone in frame.
```

---

## Lote Unidad 01 — Mateo Rojas (Start Frame: `public/assets/images/u01_paciente_carlos_frame.jpg`)

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel using the exact Start Frame image. Keep the patient completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip visually distinct in camera framing and body motion.

CLIP 1 — u01_exam_ausculta.mp4 (Foco torácico — respiración profunda visible):
From the exact Start Frame, the camera performs a smooth slow push-in toward Mateo's chest and shoulders. Mateo visibly takes two deep, labored breaths, clearly lifting his chest and shoulders upward as he inhales and exhaling with noticeable chest effort. Silent, alone in frame.

CLIP 2 — u01_glasgow_estimulo.mp4 (Glasgow — luz pupilar y mano en alto):
From the exact Start Frame, the camera pushes smoothly into a tight close-up on Mateo's eyes and face. A soft off-camera penlight beam briefly illuminates his face at 1.5s, making him squint and blink clearly, then he nods firmly and raises his right hand clearly up into frame toward the camera to show full motor obedience. Silent, alone in frame.

CLIP 3 — u01_estudio_toma.mp4 (Estudios — mirada lateral al monitor y brazo extendido):
From the exact Start Frame, Mateo clearly turns his head 35 degrees to his right looking toward an off-camera bedside monitor, extends his forearm forward as if offering his hand for an oximeter/fingerstick, winces once at 2.5s, and looks back toward the camera. Silent, alone in frame.
```

---

## Lote Unidad 02 — Lucas Benítez (Start Frame: `public/assets/images/u02_paciente_lucas_frame.jpg`)

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel using the exact Start Frame image. Keep the patient completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip visually distinct in camera framing and body motion.

CLIP 1 — u02_exam_ausculta.mp4 (Trauma torácico — dolor costal al inspirar):
From the exact Start Frame, smooth slow push-in toward Lucas's chest. Lucas tries to take a deep breath, abruptly winces with sharp right-sided rib pain, tilts his right shoulder slightly inward while holding his chest, and shifts to rapid shallow breaths. Silent, alone in frame.

CLIP 2 — u02_glasgow_estimulo.mp4 (Glasgow 14/15 — confusión leve y mano lenta):
From the exact Start Frame, tight close-up on Lucas's eyes and face. A soft off-camera penlight briefly illuminates his eyes at 1.5s; he blinks slowly with mild dazed confusion, furrows his brow, and slowly lifts his hand halfway before resting it back. Silent, alone in frame.

CLIP 3 — u02_estudio_toma.mp4 (Eco-FAST / Rx — aguanta respiración):
From the exact Start Frame, Lucas turns his head slightly toward the side, takes one controlled breath and holds it visibly still for 2 seconds as if during an ultrasound/X-ray capture, then exhales with a brief abdominal discomfort wince. Silent, alone in frame.
```

---

## Lote Unidad 03 — Sofía Méndez (Start Frame: `public/assets/images/u03_paciente_sofia_frame.jpg`)

```text
BATCH GENERATION PARAMETERS:
Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5s
Generate 3 separate individual video clips in parallel using the exact Start Frame image. Keep the patient completely alone in frame with zero doctors, hands, instruments, music, or burned-in subtitles. Make each clip visually distinct in camera framing and body motion.

CLIP 1 — u03_exam_ausculta.mp4 (Auscultación — respiración amplia y calma):
From the exact Start Frame, smooth slow push-in toward Sofía's shoulders and chest. Sofía sits upright and takes two clear, steady deep breaths with visible shoulder and chest expansion, remaining calm and cooperative. Silent, alone in frame.

CLIP 2 — u03_glasgow_estimulo.mp4 (Glasgow 15/15 — alerta, luz y mano):
From the exact Start Frame, tight close-up on Sofía's eyes and face. A soft off-camera penlight briefly illuminates her eyes at 1.5s; she blinks naturally, maintains alert eye contact, nods clearly, and lifts her hand up into frame showing crisp motor response. Silent, alone in frame.

CLIP 3 — u03_estudio_toma.mp4 (Control neurovascular — mirada al brazo):
From the exact Start Frame, Sofía turns her head downward and to the side looking at her left forearm, opens and closes her fingers clearly in frame, and looks back up calmly. Silent, alone in frame.
```
