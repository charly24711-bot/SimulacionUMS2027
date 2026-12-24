# Prompts Google Flow — Clips de Consecuencia de Maniobras Urgentes (Opción A · Unidades 4, 5 y 6)

Especificación de la **Opción A (Micro-confirmación táctica + Reacción en vivo del monitor + Video de consecuencia del paciente)** para las conductas urgentes de `M3` en [PatientEncounterModal.tsx](../src/presentation/components/PatientEncounterModal.tsx).

> **Principio clínico y técnico:** el video generado en Flow muestra la **respuesta fisiológica y verbal del paciente** (*SOLO IN SCENE*, sin manos ni dispositivos médicos entrando al cuadro que puedan mostrar mala técnica anatómica), sincronizada con el cambio inmediato de signos vitales en `VitalMonitorCanvas`.

---

## 1. Diseño de Interacción en Cabina (Opción A — para Etapa 4)

| Unidad | Maniobra urgente en `M3` | Micro-confirmación táctica (1 paso rápido) | Reacción en vivo del monitor (`VitalMonitorCanvas`) | Clips sincronizados |
|---|---|---|---|---|
| **U4 · Diego** | Aplicar presión directa y torniquete proximal | *¿Dónde colocás el torniquete y qué anotás?*<br>✅ `5–7 cm arriba de la herida + hora exacta`<br>❌ `Sobre la articulación` / `Aflojar cada 10 min` | **OK:** `FC 132→112`, `PA 80/48→94/58`, `FR 28→22`, `SpO₂ 93→96 %`<br>**Error:** `FC 132→146`, `PA 80/48→68/40`, alerta roja | `u04_accion_ok.mp4`<br>`u04_accion_error.mp4` |
| **U5 · Elena** | Activar Código Azul + DEA y evaluación inicial | *Si pierde conciencia sin trauma cervical, ¿cómo abrís vía aérea y cuánto buscás pulso?*<br>✅ `Frente-mentón + descartar gasping + pulso ≤ 10 s`<br>❌ `Esperar si boquea` / `Buscar pulso 30 s` | **OK:** `DEA LISTO · CÓDIGO AZUL`, `FR 26→22`, prepara puente a `Sala Roja (sr-paro-fv)`<br>**Error:** `FC 138→156`, `SpO₂ 89→82 %`, alerta crítica | `u05_accion_ok.mp4`<br>`u05_accion_error.mp4` |
| **U6 · Carlos** | Activar SEME código rojo + control cervical + O₂ alto flujo | *¿Cuál es la prioridad inmediata mientras llega el traslado?*<br>✅ `Control cervical + O₂ 15 L/min + vigilancia seriada sin esperar Rx`<br>❌ `Esperar radiografía primero` / `Dar calmante` | **OK:** mejora parcial de puente `SpO₂ 83→89 %`, `FR 34→28` (sigue en alerta crítica hasta equipo avanzado)<br>**Error:** `SpO₂ 83→76 %`, `PA 76/46→66/38`, alerta roja | `u06_accion_ok.mp4`<br>`u06_accion_error.mp4` |

---

## 2. Configuración Económica en Google Flow
- **Perfil validado para estos 6 clips cortos:** `Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 5 seconds` · `Outputs per prompt: 1 (x1)` → **5 puntos exactos por clip** (**30 puntos en total** por los 6 clips).
- **Cadencia de voz:** fórmula exacta validada en Unidad 2 y `u04_q1` (`Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay`, nunca `Veo 3.1 - Lite`).

---

## 3. Lote U4 — Diego Villalba (`Start Frame: public/assets/images/u04_paciente_diego_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 5 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u04_paciente_diego_frame.jpg) as the exact first frame of BOTH videos.
- Continuity: The same 26-year-old Paraguayan man in a navy-blue work t-shirt seated alone on the stool in the Ciudad del Este workshop, hands resting steadily on his right thigh with the dark-red stained cloth. Single continuous medium shot, static camera, no cuts, no music, no subtitles, no graphic gore.
- SOLO IN SCENE (MANDATORY): Completely alone in frame. NO doctor, NO hands, NO tourniquet device entering frame, NO shadows of anyone else.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, 26 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing: Start speaking at 0.4s and finish cleanly by 4.3s; quiet natural breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual videos in parallel.

1) VIDEO u04_accion_ok.mp4 (Consecuencia positiva — hemorragia controlada):
Exhaling with visible, restrained relief, shoulders relaxing slightly and breathing steadier while looking directly at the camera, saying:
"Aprieta fuerte doctor, pero paró bastante la sangre... ya no me mareo tanto."

2) VIDEO u04_accion_error.mp4 (Consecuencia negativa — maniobra errónea o demora):
Looking noticeably paler and more fatigued, eyes strained and uneasy on the camera with quick shallow breathing, saying:
"Che doctor, volvió a salir sangre y me siento más débil... se me apaga la vista."
```

---

## 4. Lote U5 — Elena Duarte (`Start Frame: public/assets/images/u05_paciente_elena_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 5 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u05_paciente_elena_frame.jpg) as the exact first frame of BOTH videos.
- Continuity: The same 58-year-old Paraguayan woman in a slate-blue cotton top semi-reclined alone on the exam couch with her right hand on her sternum, blurred clinic room and wall AED cabinet behind her. Single continuous medium close-up, static camera, no cuts, no music, no subtitles.
- SOLO IN SCENE (MANDATORY): Completely alone in frame. NO doctor, NO nurse, NO defibrillator pads/hands entering frame, NO shadows of anyone else.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (mature female voice, 58 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing: Start speaking at 0.4s and finish cleanly by 4.3s; quiet natural breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual videos in parallel.

1) VIDEO u05_accion_ok.mp4 (Consecuencia positiva — Código Azul + reposo + DEA listo):
Resting still against the exam couch with slightly calmer controlled breathing and grateful attentive eyes looking at the camera, saying:
"Gracias doctor, me quedo quieta acá... avíseme nomás cuando llegue el equipo."

2) VIDEO u05_accion_error.mp4 (Consecuencia negativa — movilizar o demorar evaluación/DEA):
Visibly paler and more short of breath, tightening her right hand over her sternum with restrained alarm (staying seated in frame, no dramatic fall), saying:
"No puedo más doctor... me aprieta muchísimo el pecho y siento que me voy a caer."
```

---

## 5. Lote U6 — Carlos Méndez (`Start Frame: public/assets/images/u06_paciente_carlos_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash
- Resolution: 360p
- Aspect Ratio: 16:9
- Duration: 5 seconds each
- Outputs per prompt: 1 (x1)
- Start Frame: Use the attached image (u06_paciente_carlos_frame.jpg) as the exact first frame of BOTH videos.
- Continuity: The same 31-year-old Paraguayan man in a charcoal-grey t-shirt and rigid beige-and-grey cervical collar on the white trauma stretcher with blurred vital signs monitor behind on the left. Keep his head completely immobilized inside the cervical collar. Single continuous medium close-up, static camera, no cuts, no music, no subtitles.
- SOLO IN SCENE (MANDATORY): Completely alone in frame. NO doctor, NO nurse, NO hands or oxygen mask entering frame, NO shadows of anyone else.
- Voice & Accent (MANDATORY FOR ALL SPEAKING VIDEOS): Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male voice, 31 years old, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync.
- Timing: Start speaking at 0.4s and finish cleanly by 4.3s; quiet natural breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual videos in parallel.

1) VIDEO u06_accion_ok.mp4 (Consecuencia positiva — SEME código rojo + control cervical + O₂ apoyo):
Head still in the cervical collar, breathing slightly less frantically with marginally more alert eyes looking at the camera, saying:
"Entra un poco mejor el aire doctor... sigo con dolor, pero ya no me ahogo tanto."

2) VIDEO u06_accion_error.mp4 (Consecuencia negativa — esperar radiografía o dar calmante):
Head still in the cervical collar, visibly heavier eyelids and strained shallow breaths with quiet hypoxic urgency, saying:
"No aguanto esperar placa doctor... cada vez entra menos aire y veo todo oscuro."
```

---

## 6. Frases del Médico para `edge-tts` (Consulta tras la maniobra — Etapa 3)
Cuando el alumno confirma la maniobra en `M3`, antes del clip de respuesta del paciente, el médico le consulta brevemente (voz `es-MX-JorgeNeural` / `es-MX-DaliaNeural`):
- **U4 (OK):** *"Torniquete aplicado y hora registrada. Diego, ¿cómo se siente ahora, bajó el mareo?"*
- **U5 (OK):** *"Código azul activado y DEA listo. Elena, quédese quieta y respire despacio, ¿cómo se siente?"*
- **U6 (OK):** *"Traslado código rojo activado con control cervical y oxígeno alto flujo. Carlos, ¿nota que entra mejor el aire?"*
