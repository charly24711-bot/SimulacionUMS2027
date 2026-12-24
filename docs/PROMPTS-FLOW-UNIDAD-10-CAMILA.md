# Prompts Google Flow — Unidad 10: Parto, Recién Nacido y Traumatismo en el Embarazo (Camila Rojas, 27 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u10_paciente_camila_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u10_idle.mp4` (espera silenciosa) + 10 respuestas (`u10_q1`–`u10_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u10_paciente_camila_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u10_paciente_camila_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 27-year-old Paraguayan pregnant woman (38 weeks) with dark hair tied back wearing a modest soft teal hospital cotton gown, semi-reclined against a white pillow on an obstetric examination bed with one hand resting on her abdomen, focused calm determination breathing through contractions. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): She is completely alone in frame for the entire clip. NO doctor, NO nurse, NO midwife, NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (female voice, 27 years old, soft palatal "ll" and "y", steady focused breathing between phrases, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; calm paced breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u10_idle):
SILENT WAITING LOOP. She DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Semi-reclined alone on the obstetric bed with one hand resting gently on her pregnant abdomen, slow paced breathing through a mild contraction, calm attentive gaze at the camera. Quiet hospital room ambient sound only.

2) VIDEO u10_q1 (Crítica — paridad, controles y líquido amniótico claro):
Calm clear eye contact while breathing steadily:
"Es mi segundo bebé doctor, todos mis controles fueron normales y el líquido salió clarito, sin color verde."

3) VIDEO u10_d1 (Distractor — menarca y ciclos en la adolescencia):
Brief focused reply through a contraction:
"A los trece años doctor, pero ahora vienen las contracciones muy seguidas, por favor ayúdeme."

4) VIDEO u10_q2 (Crítica — descarte de hemorragia obstétrica y trauma):
Gentle shake of her head with clear calm voice:
"No tengo sangrado abundante ni me golpeé la panza doctor, solo el dolor fuerte de las contracciones."

5) VIDEO u10_s1 (Secundaria — grupo sanguíneo, factor Rh y carnet perinatal):
Steady reassuring nod toward the camera:
"Soy grupo O positivo doctor, y mi esposo tiene mi carnet perinatal completo con los estudios."

6) VIDEO u10_q3 (Crítica — recepción térmica y puntaje APGAR):
Visibly relieved expression looking attentively at the camera:
"Qué alivio doctor, ¿entonces enseguida revisan si llora, respira bien y me lo acercan abrigado?"

7) VIDEO u10_d2 (Distractor — antecedentes familiares remotos de tiroides/varices):
Focused breathing, mildly strained urgency:
"No sé bien eso ahora doctor, ya siento muchísima presión abajo y necesito pujar."

8) VIDEO u10_q4 (Crítica — contracciones cada 2 min y pujo inminente):
Taking a controlled breath while resting her hand on her abdomen:
"Vienen cada dos minutos muy fuertes doctor, y siento una presión intensa abajo con ganas de pujar."

9) VIDEO u10_q5 (Crítica — prevención de compresión aortocava):
Tilting shoulders very slightly to her left with noticeable relief:
"Cuando quedo totalmente plana boca arriba me mareo un poco doctor, semi-sentada o hacia la izquierda respiro mucho mejor."

10) VIDEO u10_s2 (Secundaria — movimientos fetales hoy y acompañante):
Warm steady eye contact toward the camera:
"Sí doctor, el bebé se movió fuerte toda la mañana y mi esposo está esperando justo afuera."

11) VIDEO u10_d3 (Distractor — peso habitual hace un año):
Brief focused answer while pacing her breath:
"Pesaba sesenta kilos doctor, pero por favor concéntrese en esta contracción que el bebé ya nace."
```
