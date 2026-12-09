# Prompts Google Flow — Unidad 1: Triaje START (Mateo Benítez, 34 años)

> **Verificación curricular (MED-303 · 3° Semestre Medicina · UPMS Ciudad del Este):**
> Triaje START en accidente múltiple de colectivo: NO camina, FR 32 rpm (> 30), llenado capilar > 2 s,
> obedece órdenes (GCS 15/15) → **código ROJO**. SAMPLE (A/M/L) y control cervical por golpe en nuca.

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `c:\simulacion2027\public\assets\images\u01_paciente_carlos_frame.jpg`

## Estado actual de clips (11 clips oficiales: `u01_idle` + 10 respuestas)
- ✅ `u01_idle.mp4` (espera silenciosa, 720p, 7.93 s) — **listo**
- ✅ `u01_q1.mp4` (respuesta 1, 720p, 7.93 s) — **listo**
- ⏳ Faltan las **9 respuestas restantes** abajo (`u01_d1` a `u01_d3`) con español paraguayo fluido y solo 2–3 guiños Jopara fonéticamente transparentes (sin guaraní denso que suene artificial en Veo 3.1).

---

## Bloque en Lote para Google Flow — 9 Respuestas Restantes (Veo 3.1 - Lite · 720p · 16:9 · 8 s)

Subí **`u01_paciente_carlos_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Veo 3.1 - Lite
- Resolution: 720p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Start Frame: Use the attached image (u01_paciente_carlos_frame.jpg) as the exact first frame (initial frame) of EVERY video.
- Continuity: The same 34-year-old Paraguayan man with short dark hair, dark green hospital gown, semi-reclined on a hospital bed against a white pillow, right hand resting on his chest, pale sweaty skin. Vital signs monitor on the left, IV pole on the right, warm overhead light in a dim emergency room. Single continuous medium close-up take, static camera with subtle handheld micro-motion. No camera cuts, no music, no subtitles.
- SOLO IN SCENE (MANDATORY): He is completely alone in the frame for the entire clip. NO doctor, NO nurse, NO paramedic, NO other person, and NO hand, arm, shoulder, silhouette or shadow of anyone else may enter the frame or its edges. The doctor he talks to stays completely unseen off-camera.
- Acting (MANDATORY): Realistic, restrained and subtle emotions that fit each answer. Never exaggerated, never theatrical, no overacting, no dramatic gasping or crying. Small natural facial changes, controlled slightly fast breathing, believable patient behavior.
- Voice & Accent (MANDATORY): Adult male voice speaking fluid, natural Paraguayan Spanish from Ciudad del Este (warm clear cadence, soft palatal "ll" and "y", natural slight breathlessness from dyspnea). Keep the speech smooth and natural — NEVER Argentine "sh", NEVER Spain Spanish, NEVER Mexican accent. Accurate lip sync.
- Timing (MANDATORY): Start speaking at 0.5 seconds and finish the complete sentence cleanly by 6.5 seconds. Never cut the sentence. From 6.5 to 8 seconds keep the mouth closed, breathing quietly, eyes on the camera.
- Audio: Subtle emergency room ambience with a soft monitor beep. No music.
- INSTRUCTION: Generate ALL 9 items below as SEPARATE individual videos in parallel. Do NOT combine them into one video.

1) VIDEO u01_d1 (Distractor — línea de colectivo):
Answering briefly, then asking for help with calm urgency, hand on his chest:
"Era la línea doce que salió a las siete... pero che doctor, me falta el aire, ayúdeme primero na."

2) VIDEO u01_q2 (Crítica — falta de aire y puntada):
Nodding slightly with a subtle wince on inhalation, breathing fast and shallow:
"Sí doctor, respiro muy rápido y corto, siento una puntada fuerte acá en el costado derecho, hasyeterei."

3) VIDEO u01_s1 (Secundaria — alergias y medicación):
Calm, steady eye contact, shaking his head gently:
"No soy alérgico a nada doctor, y no tomo ninguna pastilla todos los días."

4) VIDEO u01_q3 (Crítica — orientación y nombre):
Alert but slightly fatigued from shortness of breath, looking directly at the camera:
"Me llamo Mateo Benítez... estoy acá en Ciudad del Este, pero me cuesta concentrarme porque me falta el aire."

5) VIDEO u01_d2 (Distractor — anteojos/miopía):
Mildly puzzled and tired, staying restrained and polite:
"No uso anteojos doctor... no entiendo qué tiene que ver eso ahora, me cuesta respirar."

6) VIDEO u01_q4 (Crítica — manos frías y mareo):
Glancing briefly down toward his hand, then back to the camera, pale and slightly dizzy:
"Tengo las manos frías y sudorosas doctor, siento que me voy a desmayar."

7) VIDEO u01_q5 (Crítica — golpe en cabeza/nuca):
Keeping his head still against the pillow, mild discomfort:
"Me golpeé el costado contra el asiento pero no me desmayé doctor; me duele un poco la nuca al moverme."

8) VIDEO u01_s2 (Secundaria — última ingesta):
Calm, short breathless answer looking at the camera:
"Almorcé liviano al mediodía nomás doctor, hace como cuatro horas."

9) VIDEO u01_d3 (Distractor — avisar en el trabajo):
Restrained urgency, pressing his chest slightly while looking at the camera:
"Después avisamos en el trabajo doctor, ahora por favor revíseme el pecho que me ahogo."
```

---

## Notas de naturalidad (Jopara fluido)
- Solo 3 guiños Jopara fonéticamente transparentes en toda la tanda (`che doctor / ayúdeme na` en `u01_d1`, `acá / hasyeterei` en `u01_q2`, `nomás` en `u01_s2`).
- El resto en español paraguayo limpio y fluido para evitar cortes de acento o pronunciación robótica en Veo 3.1.
