# Prompts Google Flow — Unidad 9: Intoxicaciones y Envenenamientos (Gabriel Acosta, 21 años)

> **Configuración validada en producción (`8 puntos/clip` · tonada paraguaya natural estilo Unidad 2):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 8 seconds` · `Outputs: 1 (x1)`**

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `public/assets/images/u09_paciente_gabriel_frame.jpg`

## Inventario de clips (11 clips oficiales = `11 × 8 = 88 puntos` totales)
- ⏳ `u09_idle.mp4` (espera silenciosa) + 10 respuestas (`u09_q1`–`u09_d3`)

---

## Bloque en Lote para Google Flow — 11 Clips (`Omni 1.2 Flash · 360p · 16:9 · 8 s · 8 puntos c/u`)

Subí **`u09_paciente_gabriel_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u09_paciente_gabriel_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Keep the exact same 21-year-old Paraguayan young man with short dark hair wearing a navy-blue polo shirt, seated semi-reclined on an emergency room stretcher with mild urticaria redness on neck/forearms and slightly puffy lips, anxious labored breathing, hand near his upper chest/throat. Single continuous medium close-up take, no camera cuts, no music, no subtitles.
- Alone in scene (MANDATORY): He is completely alone in frame for the entire clip. NO doctor, NO nurse, NO hand, arm, shoulder, silhouette or shadow of anyone else entering frame.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (young male voice, 21 years old, soft palatal "ll" and "y", strained breathless anxious cadence, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing (FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish cleanly by 6.5 seconds; quiet labored breathing from 6.5 to 8 seconds.
- INSTRUCTION: Generate ALL 11 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each). Do NOT combine them into one video.

1) VIDEO IDLE (u09_idle):
SILENT WAITING LOOP. He DOES NOT SPEAK at all (mouth closed or barely parted for breathing, zero speech, zero voice). Semi-reclined alone on the stretcher breathing rapidly and shallowly with worried eyes looking toward the camera. Quiet emergency room ambient sound only.

2) VIDEO u09_q1 (Crítica — desencadenante amoxicilina y tiempo de inicio):
Anxious breathless delivery looking straight at the camera:
"Era amoxicilina inyectable doctor... a los cinco minutos me salieron ronchas rojas por todo el cuerpo y se me hinchó el labio."

3) VIDEO u09_d1 (Distractor — antecedentes familiares crónicos):
Short strained reply with worried urgency:
"Mi papá tiene presión alta doctor... pero por favor se me cierra la garganta ahora mismo."

4) VIDEO u09_q2 (Crítica — estridor, lengua hinchada y sibilancias):
Hand lightly touching upper chest/throat, visibly short of breath:
"Siento un silbido fuerte en el pecho y la lengua muy pesada e hinchada doctor... por favor ayúdeme ya."

5) VIDEO u09_s1 (Secundaria — betabloqueantes / IECA):
Brief breathless shake of his head toward the camera:
"No tomo ningún remedio para la presión ni para el corazón doctor, soy joven y sano."

6) VIDEO u09_q3 (Crítica — shock distributivo y presíncope):
Pale, heavy eyelids, leaning back against the stretcher:
"Sí doctor, no puedo sentarme porque siento que me desmayo y veo todo borroso."

7) VIDEO u09_d2 (Distractor — migraña o dolor lumbar):
Anxious strained shake of his head:
"No doctor, no tengo migraña ni dolor de cintura... me falta el aire, ayúdeme por favor."

8) VIDEO u09_q4 (Crítica — ausencia de adrenalina y alergia previa a penicilina):
Urgent breathless reply looking directly at the camera:
"Nadie me puso adrenalina todavía doctor; de chico una vez me dio sarpullido con penicilina pero nunca así."

9) VIDEO u09_q5 (Crítica — compromiso gastrointestinal multisistémico):
Subtle grimace of abdominal cramping while staying semi-reclined:
"Sí doctor, me agarraron retortijones fuertes en la panza y ganas de vomitar junto con la picazón."

10) VIDEO u09_s2 (Secundaria — otros disparadores hoy):
Short strained reply looking at the camera:
"No me picó ningún insecto ni probé nada raro hoy doctor, fue apenas me aplicaron la amoxicilina."

11) VIDEO u09_d3 (Distractor — ejercicio físico y sueño):
Visibly distressed and short of breath:
"No puedo hablar de eso ahora doctor... por favor póngame el remedio ya que me ahogo."
```
