# Prompts Google Flow — Unidad 6: Condiciones de Alto Riesgo (Carlos Méndez, 31 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u06_paciente_carlos_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u06_idle.mp4` (espera silenciosa) + 10 respuestas (`u06_q1`–`u06_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u06_paciente_carlos_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u06_paciente_carlos_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 31-year-old Paraguayan man with short dark hair, light beard stubble, small faint graze on his upper forehead, wearing a charcoal-grey cotton t-shirt and a rigid beige-and-grey medical cervical collar, semi-reclined on a white trauma stretcher with dark side rails, pale clammy skin, blurred vital signs monitor on the left and IV pole on the right. Keep his head and neck completely still inside the cervical collar in every clip. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO nurse, NO paramedic, and NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Acting: Realistic, restrained hypoxic fatigue (GCS 13) and labored breathing, never exaggerated or theatrical, head immobile in the collar.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, 31 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync and subtle realistic trauma bay ambient sound.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet fast breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u06_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed or barely parted for breathing, zero speech, zero voice). Semi-reclined alone on the stretcher with his head completely still in the cervical collar, breathing noticeably fast and shallow, slightly heavy eyelids blinking slowly while looking toward the camera. Subtle trauma bay ambient sound only.

2) VIDEO u06_q1 (Crítica — mecanismo y hemitórax comprometido):
Keeping his head still in the cervical collar, speaking breathlessly with restrained discomfort to the camera:
"Golpeé fuerte el lado derecho del pecho contra el volante doctor... siento que no infla el pulmón y me duele muchísimo."

3) VIDEO u06_d1 (Distractor — esperar radiografía de tórax):
Strained breathless voice, eyes wide with quiet urgency looking directly at the camera:
"No esperemos radiografía doctor... por favor ayúdeme ahora porque ya casi no me entra aire."

4) VIDEO u06_q2 (Crítica — asimetría torácica y cuello):
Breathing fast and shallow while keeping his neck immobile, looking steadily at the camera:
"El lado derecho del pecho casi no me sube al respirar doctor, y siento mucha presión aquí en el cuello."

5) VIDEO u06_s1 (Secundaria — asma, alergias y medicación):
Short, calm breathless answer without moving his neck, looking at the camera:
"No tengo asma ni problemas de pulmón doctor, tampoco alergias ni tomo ningún remedio."

6) VIDEO u06_q3 (Crítica — signos de shock descompensado):
Slightly heavier eyelids, pale and fatigued, speaking breathlessly to the camera:
"Sí doctor, veo manchas negras y siento las manos heladas y dormidas... me estoy apagando rápido."

7) VIDEO u06_d2 (Distractor — modelo de auto y airbag):
Tired, short of breath, mildly strained expression keeping his head still:
"No tengo aire para hablar del auto doctor, por favor ayúdeme a respirar primero."

8) VIDEO u06_q4 (Crítica — mini examen neurológico GCS 13):
Opening his slightly heavy eyes more clearly toward the camera, mildly slowed yet obedient cadence:
"Abro los ojos cuando me habla doctor... estoy en urgencias, me cuesta pensar por la falta de aire, pero muevo brazos y piernas."

9) VIDEO u06_q5 (Crítica — golpe frontal y control cervical):
Keeping his head completely still in the collar, brief breathless answer:
"Rocé la frente contra el parabrisas doctor, y siento un tirón fuerte en la nuca al respirar."

10) VIDEO u06_s2 (Secundaria — cinturón de seguridad y última ingesta):
Short, steady breathless reply looking straight at the camera:
"No llevaba cinturón de seguridad doctor, y desayuné hace unas cuatro horas nomás."

11) VIDEO u06_d3 (Distractor — inhalador o calmante):
Restrained, serious breathless reply without moving his head:
"No es asma ni nervios doctor, fue el golpe brutal en el lado derecho del pecho."
```
