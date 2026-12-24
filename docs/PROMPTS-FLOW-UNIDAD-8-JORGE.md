# Prompts Google Flow — Unidad 8: Quemaduras (Jorge Vera, 41 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u08_paciente_jorge_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u08_idle.mp4` (espera silenciosa) + 10 respuestas (`u08_q1`–`u08_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u08_paciente_jorge_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u08_paciente_jorge_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 41-year-old Paraguayan man with short dark hair wearing a dark grey cotton t-shirt, seated semi-reclined on an examination stretcher in a softly blurred stabilization room, subtle redness and faint soot smudges on cheeks and forearms, holding his throat gently with restrained hoarse discomfort. Single continuous medium close-up take, no camera cuts, no music, no subtitles, no graphic gore.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO nurse, NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, 41 years old, noticeably raspy hoarse voice from smoke inhalation, soft palatal "ll" and "y", natural strained breathing, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet labored breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u08_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed, zero speech, zero voice). Semi-reclined alone on the stretcher holding his throat gently, slightly fast shallow breathing, blinking naturally with worried discomfort toward the camera. Quiet clinic ambient sound only.

2) VIDEO u08_q1 (Crítica — humo en espacio cerrado, voz ronca y esputo carbonáceo):
Mild throat clearing, speaking with hoarse strained voice toward the camera:
"Tragué bastante humo negro antes de poder abrir la puerta doctor... toso con flema oscura y me quedó la voz ronca."

3) VIDEO u08_d1 (Distractor — antecedentes familiares dermatológicos):
Subtle shake of his head with hoarse urgent tone:
"Nadie en mi familia tuvo eso doctor, pero ahora me arden muchísimo los brazos y me cuesta respirar."

4) VIDEO u08_q2 (Crítica — medidas iniciales sobre la quemadura):
Looking steadily at the camera with hoarse calm clarity:
"Solo me eché agua fresca de la canilla unos minutos doctor, no me puse crema, aceite ni hielo."

5) VIDEO u08_s1 (Secundaria — tiempo de exposición al humo en cocina cerrada):
Slightly strained breathing, answering clearly in a hoarse voice:
"Habré estado dos o tres minutos atrapado hasta destrabar la puerta doctor, estaba todo lleno de humo denso."

6) VIDEO u08_q3 (Crítica — extensión y profundidad Regla de los 9):
Glancing briefly at his forearms then back at the camera with restrained wince:
"Tengo ampollas muy dolorosas en ambos antebrazos y la cara y el cuello rojos y ardientes doctor."

7) VIDEO u08_d2 (Distractor — alimentación y litros de agua diarios):
Mildly uncomfortable, hoarse direct reply:
"Como normal y tomo agua doctor, pero por favor revisemos mi garganta que cada vez me cuesta más respirar."

8) VIDEO u08_q4 (Crítica — progresión respiratoria y edema supraglótico):
Swallowing with visible discomfort, hoarse breathless voice:
"Cada minuto siento la garganta más áspera y apretada doctor, me cuesta tragar y me falta el aire."

9) VIDEO u08_q5 (Crítica — anillos y reloj en mano quemada):
Looking down briefly at his left wrist/hand then to the camera:
"Tengo puesto el anillo y el reloj en la mano izquierda doctor, y ya siento que me empiezan a apretar."

10) VIDEO u08_s2 (Secundaria — asma/EPOC y antitetánica):
Brief hoarse reply looking at the camera:
"No tengo asma ni problemas de pulmón doctor, y la antitetánica hace más de diez años que no me pongo."

11) VIDEO u08_d3 (Distractor — control odontológico/oftalmológico):
Strained hoarse urgency looking straight at the camera:
"Hace mucho que no voy al dentista doctor, pero ahora necesito oxígeno porque me ahogo."
```
