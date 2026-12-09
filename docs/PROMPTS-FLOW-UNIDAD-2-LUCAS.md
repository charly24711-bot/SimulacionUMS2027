# Prompts Google Flow — Unidad 2: Energía Cinética (Lucas Ferreira, 24 años)

> **Verificación curricular (MED-303 · 3° Semestre Medicina · UPMS Ciudad del Este):**
> Cumple 100 % con los 5 temas oficiales de `programa-med303-primeros-auxilios.json`:
> 1. **Energía cinética y cavitación** (`Ec = ½ m·v²`, 70 km/h, eyección 5 m, trauma abdominal por manubrio)
> 2. **Trauma cerrado** (tórax derecho + abdomen rígido + hemorragia oculta)
> 3. **Colisiones vehiculares** y **Accidentes de motocicleta** (impacto frontal contra automóvil, casco rajado)
> 4. **Control espinal / Glasgow 14/15** y signos tempranos de shock hipovolémico (sed, frío, visión borrosa, PA 88/54)

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `c:\simulacion2027\public\assets\images\u02_paciente_lucas_frame.jpg`

---

## Bloque en Lote para Google Flow (Omni 1.1 Flash · 16:9 · 6–8 s)

Subí **`u02_paciente_lucas_frame.jpg`** en el asistente de Flow y pegá este bloque completo (12 clips individuales en paralelo: **Intro + Espera silenciosa `idle` + 10 respuestas**):

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.1 Flash
- Aspect Ratio: 16:9
- Duration: 6–8 seconds each
- Start Frame: Use the attached image (u02_paciente_lucas_frame.jpg) for EVERY video.
- Continuity: Keep the exact same 24-year-old Paraguayan young man lying supine on the hospital trauma stretcher wearing the rigid cervical collar and scuffed dark gray t-shirt, pale sweaty skin, blurred vital monitor in the emergency trauma room background. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync and subtle realistic trauma bay ambient sound.
- INSTRUCTION: Generate ALL 12 items below as SEPARATE individual videos in parallel. Do NOT combine them into one video.

1) VIDEO INTRO (u02_intro):
Pained, breathless yet alert expression looking toward the camera while keeping his neck still in the cervical collar, saying:
"Doctor... salí volando de la moto cuando el auto cruzó. Tenía casco pero golpeé fuerte el pecho y el muslo contra el manubrio. Me duele todo el cuerpo."

2) VIDEO IDLE (u02_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Lying supine in the cervical collar, breathing noticeably fast and shallow, blinking naturally with mild pain and looking attentively toward the camera waiting for the doctor's next question. Subtle trauma room ambient sound only.

3) VIDEO u02_q1:
Wincing slightly while keeping his neck immobile, speaking breathlessly to the camera:
"Iba como a setenta por hora, frené de golpe y salí despedido por encima del manubrio unos cinco metros."

4) VIDEO u02_d1:
Slightly exasperated through pain while looking at the camera, saying:
"Es una moto ciento cincuenta doctor, pero ahora me duele muchísimo el pecho y la pierna."

5) VIDEO u02_q2:
Mildly dazed expression, blinking slowly while keeping his head still in the collar, saying:
"El casco se rajó en el frente... creo que me quedé aturdido unos segundos antes de que llegara la ambulancia."

6) VIDEO u02_s1:
Shaking his eyes/expression calmly without moving his neck, saying:
"No soy alérgico a nada doctor, y no tomo ninguna medicación de base."

7) VIDEO u02_q3:
Wincing sharply on inhalation while looking anxiously at the camera, saying:
"En el lado derecho del tórax cuando tomo aire y en el muslo izquierdo, siento caliente y mojado el pantalón."

8) VIDEO u02_d2:
Dizzy, fatigued expression looking urgently at the camera, saying:
"Sí está todo en la billetera doctor, pero me estoy mareando mucho, revíseme por favor."

9) VIDEO u02_q4:
Grimacing slightly with nausea while keeping his head still, saying:
"Sí doctor, primero me golpeé el abdomen y el muslo contra el manubrio antes de volar; siento la panza dura y ganas de vomitar."

10) VIDEO u02_q5:
Pale, shivering slightly with dry lips and anxious eyes looking at the camera, saying:
"Puedo mover los dedos sin hormigueo doctor, pero tengo mucho frío, sed y siento que se me nubla la vista."

11) VIDEO u02_s2:
Calm breathless response looking at the camera, saying:
"Desayuné café con pan hace como tres horas doctor."

12) VIDEO u02_d3:
Urgent pained expression looking directly at the camera, saying:
"No importa la moto doctor, me falta el aire y me duele todo el cuerpo."
```
