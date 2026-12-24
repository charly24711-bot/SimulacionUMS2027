# Prompts Google Flow — Unidad 5: Evaluación Inicial y Paro Cardiorrespiratorio (Elena Duarte, 58 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u05_paciente_elena_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u05_idle.mp4` (espera silenciosa) + 10 respuestas (`u05_q1`–`u05_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u05_paciente_elena_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u05_paciente_elena_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 58-year-old Paraguayan woman with dark brown hair with subtle grey strands tied back loosely, wearing a slate-blue cotton short-sleeve top, seated semi-reclined on an examination couch with white paper liner, pressing her right hand with restrained tension against the center of her chest, pale skin with subtle cold perspiration, blurred clinic room and wall AED cabinet behind her. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): She is completely alone in frame for the entire clip. NO doctor, NO nurse, NO family member, and NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Acting: Realistic, restrained chest pressure and shortness of breath, never exaggerated or theatrical, no sudden falling out of frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (mature female voice, 58 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync and quiet clinical room ambient sound.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet natural breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u05_idle):
SILENT WAITING LOOP. She DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Semi-reclined alone on the exam couch with her right hand resting on her sternum, breathing slightly fast and shallow, blinking naturally with quiet anxious fatigue and looking attentively toward the camera. Quiet clinic ambient sound only.

2) VIDEO u05_q1 (Crítica — características e irradiación del dolor):
Pressing her right hand slightly firmer over the center of her sternum with a restrained wince, looking at the camera, saying:
"Siento un peso terrible aquí en el centro del pecho hace quince minutos, me corre al brazo izquierdo y la mandíbula."

3) VIDEO u05_d1 (Distractor — caminar hasta otra sala):
Looking tired and pale, gently shaking her head while holding her chest, saying:
"No puedo levantarme ni caminar doctor, apenas me sostengo sentada y se me está oscureciendo la vista."

4) VIDEO u05_q2 (Crítica — factores de riesgo cardiovascular):
Slightly anxious eye contact, speaking clearly despite shortness of breath, saying:
"Soy hipertensa hace diez años y fumo doctor; la verdad que hace unos meses dejé de tomar mis pastillas."

5) VIDEO u05_s1 (Secundaria — alergias medicamentosas):
Calm, brief shake of her head while keeping her hand over her chest, saying:
"No soy alérgica a ningún medicamento doctor, nunca tuve reacciones con remedios."

6) VIDEO u05_q3 (Crítica — palpitaciones y presíncope inminente):
Taking a short shallow breath, visibly pale and uneasy looking straight at the camera, saying:
"Siento el pecho temblando por dentro doctor, me falta mucho el aire y siento que me voy a desvanecer ahora mismo."

7) VIDEO u05_d2 (Distractor — té caliente / susto):
Subtle furrowed brow, speaking with calm urgency while pressing her sternum, saying:
"No es un susto doctor, no quiero té; esta presión en el pecho me aprieta cada vez más fuerte."

8) VIDEO u05_q4 (Crítica — respuesta, respiración y preparación del DEA):
Speaking slightly softer and more breathlessly, eyes fatigued yet focused on the camera, saying:
"Cada vez me cuesta más hablar doctor... siento la respiración cortada y el corazón muy acelerado."

9) VIDEO u05_q5 (Crítica — vía aérea libre sin trauma cervical y episodios previos):
Shaking her head gently with clear unobstructed voice, saying:
"No tengo nada en la boca ni me golpeé el cuello doctor, y nunca en mi vida me agarró un dolor así."

10) VIDEO u05_s2 (Secundaria — última ingesta y náuseas):
Subtle grimace of mild nausea, speaking calmly to the camera, saying:
"Comí un bocado hace tres horas nomás doctor, y ahora me agarraron ganas de vomitar."

11) VIDEO u05_d3 (Distractor — carnet / seguro administrativo):
Restrained urgency, eyes worried on the camera while holding her chest, saying:
"Después anotamos el seguro doctor, por favor llame a urgencias primero porque siento que me desmayo."
```
