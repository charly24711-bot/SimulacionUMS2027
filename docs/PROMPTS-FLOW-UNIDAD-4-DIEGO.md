# Prompts Google Flow — Unidad 4: OVACE y Control de Hemorragias (Diego Villalba, 26 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u04_paciente_diego_frame.jpg`

## Estado de clips (11 clips oficiales: `u04_idle` + 10 respuestas) — ✅ COMPLETO (11/11)
- ✅ `u04_idle.mp4`, `u04_q1.mp4`, `u04_q2.mp4`, `u04_q3.mp4`, `u04_q4.mp4`, `u04_q5.mp4`, `u04_s1.mp4`, `u04_s2.mp4`, `u04_d1.mp4`, `u04_d2.mp4`, `u04_d3.mp4` — **todos integrados en `public/assets/videos/` y enlazados en `src/data/scenes/patientScenes.ts`**
- ✅ Voces de doctores (`u04_doc_m_*.mp3` y `u04_doc_f_*.mp3`, 20/20 + `accion_ok`) — **integradas con `es-MX-JorgeNeural` / `es-MX-DaliaNeural`**

---

## Bloque en Lote para Google Flow — 10 Clips Restantes (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u04_paciente_diego_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u04_paciente_diego_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 26-year-old Paraguayan young man seated on the workshop stool wearing the grime-dusted navy-blue cotton t-shirt and dark work pants, pressing both hands onto the dark-red stained cloth over his right thigh, blurred mechanical workshop background with open metal door and unplugged angle grinder on the bench. Single continuous medium shot, no camera cuts, no music, no subtitles, no open wound.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO paramedic, NO coworker, NO other person, and NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Acting: Realistic, restrained pain and mild dizziness, never exaggerated or theatrical.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync and subtle realistic workshop ambient sound.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet natural breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 10 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u04_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Seated alone on the stool pressing both hands steadily on the cloth over his right thigh, breathing slightly fast and shallow, blinking naturally with mild pale fatigue and looking attentively toward the camera. Subtle workshop ambient sound only.

2) VIDEO u04_d1 (Distractor — seguro laboral y dueño de la amoladora):
Calm, serious, slightly tired expression looking directly at the camera, saying:
"La máquina es del taller nomás doctor, después vemos el tema del seguro; ahora necesito que me atienda primero la pierna."

3) VIDEO u04_q2 (Crítica — mareos, sed, frío y visión borrosa):
Pale, shivering slightly with dry lips and anxious eyes looking at the camera, saying:
"Sí doctor, tengo mucha sed, escalofríos y cuando levanto la cabeza se me nubla toda la vista."

4) VIDEO u04_s1 (Secundaria — alergias y anticoagulantes):
Calm, steady eye contact, shaking his head gently while keeping pressure on the cloth, saying:
"No soy alérgico a nada doctor, y no tomo anticoagulantes ni ninguna medicación diaria."

5) VIDEO u04_q3 (Crítica — vía aérea permeable / descarte de OVACE):
Speaking with a clear unobstructed voice despite fast breathing, nodding slightly to the camera, saying:
"Sí puedo hablar y toser bien doctor, no tengo nada atascado en la garganta; solo me dieron arcadas por el susto."

6) VIDEO u04_d2 (Distractor — ofrecer vaso de agua fría):
Dry lips, looking tired and mildly nauseated toward the camera, saying:
"Tengo muchísima sed doctor, pero siento náuseas y mareo; creo que si tomo agua voy a vomitar."

7) VIDEO u04_q4 (Crítica — presión previa y torniquete):
Glancing briefly down at the soaked cloth under his hands, then back to the camera, saying:
"Un compañero apoyó este trapo flojo encima pero ya se empapó entero doctor; nadie me puso torniquete todavía."

8) VIDEO u04_q5 (Crítica — otros golpes y perfusión distal):
Keeping his head steady, looking seriously at the camera with mild concern, saying:
"No me golpeé la cabeza ni el pecho doctor, pero siento el pie derecho muy frío y medio dormido."

9) VIDEO u04_s2 (Secundaria — última ingesta SAMPLE):
Calm breathless response looking directly at the camera, saying:
"Tomé tereré y comí algo liviano hace como dos horas nomás doctor."

10) VIDEO u04_d3 (Distractor — vacuna antitetánica):
Dizzy and fatigued expression looking urgently at the camera, saying:
"No me acuerdo ahora de la vacuna doctor, por favor frene este sangrado porque siento que me voy a desmayar."
```
