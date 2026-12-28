# Plan Diario Google Flow (Presupuesto ≤ 50 puntos/día) — Cierre U05 y U06

> **Perfil validado (tonada paraguaya natural · máximo rendimiento por crédito):**
> - Diálogos / Idle (`8 s`): **`Omni 1.2 Flash` · `360p` · `16:9` · `8 seconds` · `x1`** = **`8 puntos/clip`**
> - Conductas (`5 s`): **`Omni 1.2 Flash` · `360p` · `16:9` · `5 seconds` · `x1`** = **`5 puntos/clip`**

---

## Resumen de Días (actualizado 28/12/2026)

| Día | Unidad | Qué se genera | Puntos | Estado |
|---|---|---|---|---|
| **Día 1** | **U05 · Elena** | 6 diálogos (`q1`, `d1`, `q2`, `d2`, `q4`, `q5`) | **48 pts** | ✅ **COMPLETO (27/12)** |
| **Día 2** | **U05 · Elena** | 2 diálogos (`s2`, `d3` · `8 s`) + `u05_accion_error` (`5 s`) → **U05 100% COMPLETO** | **21 pts** | ✅ **COMPLETO (28/12)** *(quedan 29 pts hoy → 3 clips U06 = 24 pts)* |
| **Día 3** | **U06 · Carlos** | `u06_idle` + 5 diálogos (`q1`, `d1`, `q2`, `s1`, `q3`) | **48 pts** | ⏳ **SIGUIENTE** |
| **Día 4** | **U06 · Carlos** | 5 diálogos (`d2`, `q4`, `q5`, `s2`, `d3`) + `u06_accion_ok` (`5 s`) + `u06_accion_error` (`5 s`) | **50 pts** | ⏳ Pendiente |
| **Día 5** | **U06 · Carlos** | 5 maniobras (`glasgow O/V/M`, `exam`, `study` · `5 s`) en [PROMPTS-FLOW-MANIOBRAS-U4-U5-U6.md](PROMPTS-FLOW-MANIOBRAS-U4-U5-U6.md) → **CIERRA U06 100%** | **25 pts** | ⏳ Pendiente *(sobran 25 pts → podés cerrar acciones de U01 + U02)* |

### Panorama global de videos pendientes (`U01`–`U11`)
- **U04 (Diego):** ✅ **100% completo** (45/45 archivos).
- **U05 (Elena):** ✅ **100% completo** (45/45 archivos — 10/10 diálogos · 5/5 maniobras · `accion_ok` + `accion_error`).
- **U01–U03:** los 10/10 diálogos ya están completos; solo faltan clips cortos de `5 s` (U01: 2 acciones = 10 pts · U02: `exam`, `study` + 2 acciones = 20 pts · U03: 5 maniobras + 2 acciones = 35 pts) → guías listas en [PROMPTS-FLOW-MANIOBRAS-Y-ESTUDIOS.md](PROMPTS-FLOW-MANIOBRAS-Y-ESTUDIOS.md) y [PROMPTS-FLOW-ACCIONES-U1-U2-U3.md](PROMPTS-FLOW-ACCIONES-U1-U2-U3.md).
- **U06 (Carlos):** póster + 22 voces OK → faltan 18 clips (`123 pts` = ~2.5 días) → guías listas en [PROMPTS-FLOW-UNIDAD-6-CARLOS.md](PROMPTS-FLOW-UNIDAD-6-CARLOS.md), [PROMPTS-FLOW-ACCIONES-U4-U5-U6.md](PROMPTS-FLOW-ACCIONES-U4-U5-U6.md) y [PROMPTS-FLOW-MANIOBRAS-U4-U5-U6.md](PROMPTS-FLOW-MANIOBRAS-U4-U5-U6.md).
- **U07–U11:** pósters OK + voces Gemini en automatización diaria (**61/110** al 27/12) → **100% de las guías listas** (`PROMPTS-FLOW-UNIDAD-7..11.md`, [PROMPTS-FLOW-ACCIONES-U7-U11.md](PROMPTS-FLOW-ACCIONES-U7-U11.md) y [PROMPTS-FLOW-MANIOBRAS-U7-U11.md](PROMPTS-FLOW-MANIOBRAS-U7-U11.md) = `123 pts` por unidad).

---

## ~~DÍA 1 — U05 Elena Duarte (`6 clips × 8 pts = 48 puntos`)~~ ✅ COMPLETADO (27/12/2026)
> Ya integrados y validados en disco (`u05_q1`, `u05_d1`, `u05_q2`, `u05_d2`, `u05_q4`, `u05_q5` — commit `6cbe352`). **NO volver a generar este bloque.**
**Start Frame:** `public/assets/images/u05_paciente_elena_frame.jpg`  
*(Ya están integrados y NO se repiten: `u05_idle`, `u05_s1`, `u05_q3`, `u05_accion_ok` y las 5 maniobras).*

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 8 seconds each | Outputs: 1 (x1)
- Start Frame: Use the attached image (u05_paciente_elena_frame.jpg) as the exact first frame of EVERY video.
- Continuity: Exact same 58-year-old Paraguayan woman, dark brown hair with subtle grey strands tied back loosely, slate-blue cotton short-sleeve top, semi-reclined on exam couch with white paper liner, pressing her right hand with restrained tension against the center of her chest, pale skin with subtle cold perspiration, blurred clinic room and wall AED cabinet behind her. Single continuous medium close-up, no cuts, no music, no subtitles.
- SOLO IN SCENE (MANDATORY): Completely alone in frame. NO doctor, NO nurse, NO hands/arms/shadows of anyone else.
- Voice & Accent (MANDATORY): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (mature female voice, 58 years old, soft palatal "ll"/"y", natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing: Start speaking at 0.5s, finish cleanly by 6.5s; quiet breathing 6.5s–8.0s.
- INSTRUCTION: Generate ALL 6 items below as SEPARATE individual 360p (8-second) videos in parallel (8 credits each).

1) VIDEO u05_q1:
Pressing her right hand slightly firmer over the center of her sternum with a restrained wince, looking at the camera, saying:
"Siento un peso terrible aquí en el centro del pecho hace quince minutos, me corre al brazo izquierdo y la mandíbula."

2) VIDEO u05_d1:
Looking tired and pale, gently shaking her head while holding her chest, saying:
"No puedo levantarme ni caminar doctor, apenas me sostengo sentada y se me está oscureciendo la vista."

3) VIDEO u05_q2:
Slightly anxious eye contact, speaking clearly despite shortness of breath, saying:
"Soy hipertensa hace diez años y fumo doctor; la verdad que hace unos meses dejé de tomar mis pastillas."

4) VIDEO u05_d2:
Subtle furrowed brow, speaking with calm urgency while pressing her sternum, saying:
"No es un susto doctor, no quiero té; esta presión en el pecho me aprieta cada vez más fuerte."

5) VIDEO u05_q4:
Speaking slightly softer and more breathlessly, eyes fatigued yet focused on the camera, saying:
"Cada vez me cuesta más hablar doctor... siento la respiración cortada y el corazón muy acelerado."

6) VIDEO u05_q5:
Shaking her head gently with clear unobstructed voice, saying:
"No tengo nada en la boca ni me golpeé el cuello doctor, y nunca en mi vida me agarró un dolor así."
```

---

## DÍA 2 — Cierre U05 Elena Duarte (`16 + 5 = 21 puntos`)
**Start Frame:** `public/assets/images/u05_paciente_elena_frame.jpg`

### Bloque 2A — 2 diálogos restantes (`8 s` · `16 puntos`)
```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 8 seconds each | Outputs: 1 (x1)
- Start Frame: u05_paciente_elena_frame.jpg | SOLO IN SCENE (no doctor, no hands/shadows).
- Continuity: Exact same 58-year-old Paraguayan woman in slate-blue top on exam couch, right hand on sternum, blurred AED cabinet behind her. Single continuous medium close-up, no cuts, no music, no subtitles.
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (female, 58 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start speaking at 0.5s, finish by 6.5s; quiet breathing 6.5s–8.0s.
- INSTRUCTION: Generate BOTH items as SEPARATE individual 8-second videos in parallel.

1) VIDEO u05_s2:
Subtle grimace of mild nausea, speaking calmly to the camera, saying:
"Comí un bocado hace tres horas nomás doctor, y ahora me agarraron ganas de vomitar."

2) VIDEO u05_d3:
Restrained urgency, eyes worried on the camera while holding her chest, saying:
"Después anotamos el seguro doctor, por favor llame a urgencias primero porque siento que me desmayo."
```

### Bloque 2B — Conducta de error (`5 s` · `5 puntos`)
```text
PARAMETERS:
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5 seconds | Outputs: 1 (x1)
- Start Frame: u05_paciente_elena_frame.jpg | SOLO IN SCENE (no doctor, no hands/shadows).
- Continuity: Exact same 58-year-old Paraguayan woman in slate-blue top on exam couch, right hand on sternum, blurred AED cabinet behind her. Single continuous medium close-up, no cuts, no music, no subtitles.
- Audio Cleanliness (MANDATORY): Clean dry studio voice only. ZERO background hum, ZERO electrical buzz, ZERO fluorescent/AC noise, ZERO medical monitor beeps, dead-silent room tone.
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (female, 58 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start speaking at 0.4s, finish by 4.3s; quiet breathing until 5.0s.

VIDEO u05_accion_error:
Visibly paler and more short of breath, tightening her right hand over her sternum with restrained alarm (staying seated in frame, no dramatic fall), saying:
"No puedo más doctor... me aprieta muchísimo el pecho y siento que me voy a caer."
```

---

## DÍA 3 — U06 Carlos Méndez Parte 1 (`6 clips × 8 pts = 48 puntos`)
**Start Frame:** `public/assets/images/u06_paciente_carlos_frame.jpg`

```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 8 seconds each | Outputs: 1 (x1)
- Start Frame: u06_paciente_carlos_frame.jpg | SOLO IN SCENE (no doctor, no hands/shadows).
- Continuity: Exact same 31-year-old Paraguayan man, short dark hair, light beard stubble, faint forehead graze, charcoal-grey t-shirt, rigid beige-and-grey cervical collar, semi-reclined on white trauma stretcher. Keep head and neck 100% still inside the cervical collar in EVERY clip. Single continuous medium close-up, no cuts, no music, no subtitles.
- Audio Cleanliness (MANDATORY): Clean dry studio voice only. ZERO background hum, ZERO electrical buzz, ZERO fluorescent/AC noise, ZERO medical monitor beeps, dead-silent room tone.
- Voice & Accent (FOR SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male, 31 years old, soft palatal "ll"/"y", breathless fatigued rhythm, never Argentine "sh").
- Timing (FOR SPEAKING VIDEOS): Start at 0.5s, finish by 6.5s; fast shallow breathing 6.5s–8.0s.
- INSTRUCTION: Generate ALL 6 items as SEPARATE individual 8-second videos in parallel.

1) VIDEO IDLE (u06_idle):
SILENT WAITING LOOP. Completely mute/dead-silent audio (ZERO speech, ZERO voice, ZERO background hum, ZERO room buzz). Head completely still in the cervical collar, fast shallow breathing, slightly heavy eyelids blinking slowly toward the camera.

2) VIDEO u06_q1:
Head still in cervical collar, speaking breathlessly to the camera:
"Golpeé fuerte el lado derecho del pecho contra el volante doctor... siento que no infla el pulmón y me duele muchísimo."

3) VIDEO u06_d1:
Head still in collar, strained breathless urgency looking straight at the camera:
"No esperemos radiografía doctor... por favor ayúdeme ahora porque ya casi no me entra aire."

4) VIDEO u06_q2:
Head still in collar, fast shallow breathing looking steadily at the camera:
"El lado derecho del pecho casi no me sube al respirar doctor, y siento mucha presión aquí en el cuello."

5) VIDEO u06_s1:
Head still in collar, brief calm breathless answer:
"No tengo asma ni problemas de pulmón doctor, tampoco alergias ni tomo ningún remedio."

6) VIDEO u06_q3:
Head still in collar, pale and fatigued with heavier eyelids:
"Sí doctor, veo manchas negras y siento las manos heladas y dormidas... me estoy apagando rápido."
```

---

## DÍA 4 — U06 Carlos Méndez Parte 2 (`40 + 10 = 50 puntos`)
**Start Frame:** `public/assets/images/u06_paciente_carlos_frame.jpg`

### Bloque 4A — 5 diálogos restantes (`8 s` · `40 puntos`)
```text
BATCH GENERATION PARAMETERS (APPLY TO EVERY VIDEO BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 8 seconds each | Outputs: 1 (x1)
- Start Frame: u06_paciente_carlos_frame.jpg | SOLO IN SCENE | Keep head 100% still inside the cervical collar.
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male, 31 years old, soft palatal "ll"/"y", breathless rhythm, never Argentine "sh").
- Timing: Start at 0.5s, finish by 6.5s; fast breathing 6.5s–8.0s.
- INSTRUCTION: Generate ALL 5 items as SEPARATE individual 8-second videos in parallel.

1) VIDEO u06_d2:
Tired, short of breath, head still in collar:
"No tengo aire para hablar del auto doctor, por favor ayúdeme a respirar primero."

2) VIDEO u06_q4:
Opening slightly heavy eyes clearly toward camera, head still in collar:
"Abro los ojos cuando me habla doctor... estoy en urgencias, me cuesta pensar por la falta de aire, pero muevo brazos y piernas."

3) VIDEO u06_q5:
Head completely still in collar, brief breathless answer:
"Rocé la frente contra el parabrisas doctor, y siento un tirón fuerte en la nuca al respirar."

4) VIDEO u06_s2:
Steady breathless reply looking straight at camera, head still:
"No llevaba cinturón de seguridad doctor, y desayuné hace unas cuatro horas nomás."

5) VIDEO u06_d3:
Restrained serious breathless reply, head still in collar:
"No es asma ni nervios doctor, fue el golpe brutal en el lado derecho del pecho."
```

### Bloque 4B — 2 conductas U06 (`5 s` · `10 puntos`)
```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5 seconds each | Outputs: 1 (x1)
- Start Frame: u06_paciente_carlos_frame.jpg | SOLO IN SCENE | Keep head 100% still inside the cervical collar.
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (male, 31 years old, never Argentine "sh").
- Timing: Start at 0.4s, finish by 4.3s; breathing until 5.0s.
- INSTRUCTION: Generate BOTH items as SEPARATE individual 5-second videos in parallel.

1) VIDEO u06_accion_ok:
Head still in collar, breathing slightly less frantically with marginally more alert eyes:
"Entra un poco mejor el aire doctor... sigo con dolor, pero ya no me ahogo tanto."

2) VIDEO u06_accion_error:
Head still in collar, visibly heavier eyelids and strained shallow breaths with quiet hypoxic urgency:
"No aguanto esperar placa doctor... cada vez entra menos aire y veo todo oscuro."
```
