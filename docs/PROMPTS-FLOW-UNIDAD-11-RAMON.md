# Prompts Google Flow — Unidad 11: Transporte e Inmovilización (Ramón Paredes, 45 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u11_paciente_ramon_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u11_idle.mp4` (espera silenciosa) + 10 respuestas (`u11_q1`–`u11_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u11_paciente_ramon_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u11_paciente_ramon_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 45-year-old Paraguayan man with short salt-and-pepper dark hair wearing a faded blue work shirt and a rigid beige-and-grey cervical immobilization collar, lying supine and completely immobile on a trauma backboard stretcher looking straight upward toward the camera. Keep his head and neck 100% still inside the collar in EVERY clip (NEVER nod or shake his head). Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO paramedic, NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (mature male voice, 45 years old, soft palatal "ll" and "y", calm cautious attentive cadence, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet steady breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u11_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Lying completely still supine in the cervical collar looking upward at the camera, natural steady breathing and blinking, head 100% immobilized. Quiet emergency bay ambient sound only.

2) VIDEO u11_q1 (Crítica — inmovilidad neutra y dolor cervical en línea media):
Head completely still in the collar, alert worried eyes looking straight at the camera:
"Entendido doctor, me quedo quieto mirando hacia arriba. El dolor es justo en el medio de la nuca."

3) VIDEO u11_d1 (Distractor — antecedentes familiares cardíacos o diabetes):
Head completely still, calm worried tone:
"Mi tío tiene diabetes doctor, pero por favor aseguremos mi cuello que siento corriente en las manos."

4) VIDEO u11_q2 (Crítica — parestesias en manos y movilidad en pies):
Head completely still in the collar, speaking clearly with concern:
"Puedo mover los pies despacio doctor, pero siento corriente eléctrica y hormigueo en los dedos de ambas manos."

5) VIDEO u11_s1 (Secundaria — cirugías de columna, hernias y anticoagulantes):
Head completely still, calm clear reply:
"Nunca me operaron la columna ni tengo hernias doctor, y tampoco tomo anticoagulantes."

6) VIDEO u11_q3 (Crítica — rotación en bloque y traslado especializado):
Head completely still, attentive questioning eyes toward the camera:
"¿Me van a mover entre varios manteniendo toda la espalda recta sin doblar el cuello, doctor?"

7) VIDEO u11_d2 (Distractor — acidez estomacal o reflujo):
Head completely still, polite focused reply:
"No tengo reflujo doctor, lo que me preocupa es este hormigueo en los dedos después de la caída."

8) VIDEO u11_q4 (Crítica — mecanismo de caída de 4 metros y conciencia):
Head completely still, clear detailed answer:
"Caí de unos cuatro metros desde el techo directo de espaldas y nuca doctor, me quedé sin aire unos segundos pero no me desmayé."

9) VIDEO u11_q5 (Crítica — vigilancia de mecánica respiratoria C3-C5):
Head completely still, taking a calm normal breath before speaking:
"Puedo respirar tranquilo y sin dolor en el pecho doctor, solo tengo mucha tensión en la nuca."

10) VIDEO u11_s2 (Secundaria — manipulación previa por testigos):
Head completely still, clear calm reply:
"No doctor, mi vecino me dijo que no me mueva para nada hasta que llegue la ambulancia."

11) VIDEO u11_d3 (Distractor — último control de agudeza visual):
Head completely still, focused urgent tone:
"Veo bien doctor, pero ahora prefiero que coordinemos la tabla y la ambulancia."
```
