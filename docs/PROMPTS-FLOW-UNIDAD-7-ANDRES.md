# Prompts Google Flow — Unidad 7: Evaluación Secundaria y Traumatismos (Andrés Giménez, 38 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u07_paciente_andres_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u07_idle.mp4` (espera silenciosa) + 10 respuestas (`u07_q1`–`u07_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u07_paciente_andres_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u07_paciente_andres_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 38-year-old Paraguayan man with short dark hair and light beard stubble wearing a dusty light-olive work t-shirt, seated alert on an examination stretcher in a softly blurred emergency trauma bay, supporting his injured forearm steadily against his torso, restrained pain expression. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO nurse, NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, 38 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, clear calm pained cadence, never Argentine "sh" and never Spain Spanish) with natural lip sync and quiet trauma bay ambient sound.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet natural breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u07_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Seated alert alone on the stretcher holding his injured forearm steadily, natural breathing and blinking, attentive eye contact with the camera. Quiet clinic ambient sound only.

2) VIDEO u07_q1 (Crítica — mecanismo de caída de altura):
Speaking clearly with restrained discomfort while holding his forearm steady, looking at the camera:
"Estaba pintando arriba en una escalera de tres metros doctor, resbalé y atajé todo el peso con el brazo izquierdo."

3) VIDEO u07_d1 (Distractor — antecedentes familiares de osteoporosis/artritis):
Brief shake of his head, polite but focused on his arm pain:
"Que yo sepa no doctor, mi mamá nomás tiene dolores de rodilla por la edad, pero ahora me duele muchísimo este brazo."

4) VIDEO u07_q2 (Crítica — evaluación neurovascular distal):
Wiggling his fingers gently while keeping the wrist still, wincing slightly:
"Siento bien cuando toca mis dedos y están tibios doctor, pero intentar girar la muñeca me da una puntada terrible."

5) VIDEO u07_s1 (Secundaria — mano dominante y ocupación):
Calm clear reply looking straight at the camera:
"Soy diestro doctor y trabajo como pintor de obra, por suerte el brazo golpeado es el izquierdo."

6) VIDEO u07_q3 (Crítica — descartar fractura abierta):
Glancing briefly down at his intact forearm skin then back to the camera:
"No sangró nada doctor, la piel está entera, solamente se hinchó rápido y quedó doblado el antebrazo."

7) VIDEO u07_d2 (Distractor — chequeos anuales de colesterol/glucemia):
Mildly surprised, calm direct reply:
"Hace un par de años que no me hago análisis de rutina doctor, pero ahora prefiero que me revisen el brazo."

8) VIDEO u07_q4 (Crítica — examen regional cefalocaudal):
Shaking his head gently without moving his arm abruptly:
"El cuello, el pecho y la panza no me duelen nada doctor; solo me raspé un poco la cadera izquierda al caer."

9) VIDEO u07_q5 (Crítica — descarte de TEC):
Clear alert eye contact, reassuring nod:
"No me golpeé la cabeza ni perdí el conocimiento doctor, estoy totalmente despierto y veo claro."

10) VIDEO u07_s2 (Secundaria — fracturas previas, medicación y ayuno):
Steady, concise reply looking at the camera:
"Nunca me fracturé ese brazo ni tomo remedios doctor, y almorcé hace dos horas nomás."

11) VIDEO u07_d3 (Distractor — horas de sueño y deportes):
Polite but mildly impatient wince from arm pain:
"Duermo unas siete horas y juego fútbol a veces doctor, pero inmovilicemos primero el brazo por favor."
```
