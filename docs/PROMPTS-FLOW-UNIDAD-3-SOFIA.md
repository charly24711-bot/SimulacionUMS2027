# Prompts Google Flow — Unidad 3: Escenario de Acción (Sofía Galeano, 29 años)

> **Verificación curricular (MED-303 · 3° Semestre Medicina · UPMS Ciudad del Este):**
> Cumple 100 % con los 3 ejes oficiales de `programa-med303-primeros-auxilios.json`:
> 1. **Seguridad de escena** (cables eléctricos caídos, olor a nafta/combustible, tráfico rápido)
> 2. **Aspectos legales** (consentimiento expreso de víctima lúcida · GCS 15/15)
> 3. **Derechos de la víctima** (confidencialidad médica, rechazo de fotos y trato humanizado)

---

## Imagen Base Maestra (Start Frame para TODOS los clips)
- `c:\simulacion2027\public\assets\images\u03_paciente_sofia_frame.jpg`

## Estado actual de clips (11 clips oficiales: `u03_idle` + 10 respuestas)
- ✅ `u03_s2.mp4` (`1280×720`, `7.93 s`, solo Sofía en cuadro, frase completa) — **listo, no hace falta regenerar**
- ⏳ **10 clips para subir a `720p` limpio** (9 estaban en `360p` y `u03_q1` tenía un rescatista entrando por el borde derecho).

---

## Bloque en Lote para Google Flow — 10 Clips en 720p (Veo 3.1 - Lite · 720p · 16:9 · 8 s)

Subí **`u03_paciente_sofia_frame.jpg`** en Google Flow y pegá este bloque completo:

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Veo 3.1 - Lite
- Resolution: 720p
- Aspect Ratio: 16:9
- Duration: 8 seconds each
- Start Frame: Use the attached image (u03_paciente_sofia_frame.jpg) as the exact first frame (initial frame) of EVERY video.
- Continuity: The same 29-year-old Paraguayan woman with dark wavy shoulder-length hair, wearing a black long-sleeve V-neck sweater and blue jeans, seated on the metal roadside guardrail holding her injured left forearm (visible scrape/cut), with the smoking damaged grey sedan and downed electrical cable on the asphalt behind her and light highway traffic in soft bokeh. Natural overcast daylight, single continuous medium close-up take, static camera with subtle handheld micro-motion. No camera cuts, no music, no subtitles.
- SOLO IN SCENE (MANDATORY): She is completely alone in the foreground for the entire clip. NO paramedic, NO firefighter, NO rescuer, NO doctor, NO bystander, and NO shoulder, arm, body part, mask, silhouette or shadow of anyone else may enter the frame or its edges. The medic she talks to stays completely unseen off-camera.
- Acting (MANDATORY): Realistic, restrained and subtle emotions that fit each answer. Never exaggerated, never theatrical, no overacting, no dramatic screaming or crying. Natural facial expressions, controlled breathing, believable patient behavior.
- Voice & Accent (MANDATORY): Adult female voice speaking fluid, natural Paraguayan Spanish from Ciudad del Este (warm clear cadence, soft palatal "ll" and "y", natural alertness after a road accident). Keep speech smooth and natural — NEVER Argentine "sh", NEVER Spain Spanish, NEVER Mexican accent. Accurate lip sync.
- Timing (MANDATORY FOR SPEAKING VIDEOS): Start speaking at 0.5 seconds and finish the complete sentence cleanly by 6.5 seconds. Never cut the sentence. From 6.5 to 8 seconds keep mouth closed, breathing steadily, eyes on the camera.
- Audio: Soft distant highway traffic hum and faint outdoor wind. No music.
- INSTRUCTION: Generate ALL 10 items below as SEPARATE individual videos in parallel. Do NOT combine them into one video.

1) VIDEO IDLE (u03_idle):
SILENT WAITING LOOP. She DOES NOT SPEAK at any moment: mouth closed, zero speech, zero voice, zero lip movement. Seated alone on the guardrail holding her injured left forearm, breathing slightly fast from nerves, blinking naturally, glancing briefly toward the smoking car once and returning her eyes attentively to the camera. First and last frames match closely for smooth looping. Outdoor traffic ambience only.

2) VIDEO u03_q1 (Crítica — consentimiento y bomberos):
Looking directly at the camera with calm urgency, glancing briefly toward the downed cable behind her, saying:
"Sí doctor, por favor ayúdeme... pero primero avisemos a los bomberos por los cables caídos."

3) VIDEO u03_d1 (Distractor — sacar cartera del auto):
Raising her right hand slightly in a restrained stop gesture, worried but controlled, saying:
"No doctor, ni se acerque. Hay cables chispeando y olor fuerte a nafta, no arriesgue su vida por la cartera."

4) VIDEO u03_q2 (Crítica — riesgos visibles):
Looking briefly back toward the car and road, then to the camera, saying:
"El motor sigue humeando, cayó un cable sobre el capot y pasan autos rápido al lado, ¡peligrosoiterei doctor!"

5) VIDEO u03_s1 (Secundaria — alergias y medicación):
Calm, clear eye contact, shaking her head gently, saying:
"No tengo alergias a medicamentos ni tomo pastillas todos los días, doctor."

6) VIDEO u03_q3 (Crítica — herida y sensibilidad en brazo):
Showing her injured left forearm gently and wiggling her fingers slightly to demonstrate mobility, saying:
"Tengo un corte en el antebrazo izquierdo, me arde al girar la muñeca, pero siento bien todos los dedos."

7) VIDEO u03_d2 (Distractor — culpa del choque y seguro):
Mildly frustrated yet polite, holding her injured forearm, saying:
"Eso lo verá la policía después, doctor... ahora me duele el brazo y necesito que aseguren los cables."

8) VIDEO u03_q4 (Crítica — víctima única):
Reassuring, steady expression looking at the camera, saying:
"Venía sola nomás doctor, pude bajarme por la puerta del acompañante apenas frenó el auto."

9) VIDEO u03_q5 (Crítica — falta de aire, pecho o cuello):
Taking a brief steady breath, calm and lucid, saying:
"Respiro un poco acelerada por el susto, pero no me duele el pecho ni el cuello y no perdí el conocimiento."

10) VIDEO u03_d3 (Distractor — foto para WhatsApp):
Firm, dignified and restrained refusal, shaking her head slightly, saying:
"No doctor, de ninguna manera. No quiero que circulen fotos mías ni del accidente."
```
