# Prompts Google Flow — Clips de Consecuencia de Maniobras (Opción A · Unidades 1, 2 y 3)

> **Perfil económico validado (`5 puntos/clip` · 6 clips = `30 puntos` totales):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 5 seconds` · `Outputs: 1 (x1)`**
> **Regla SOLO IN SCENE:** paciente 100 % solo en cuadro (sin manos, mascarillas, médicos ni sombras externas).

---

## 1. Lote U1 — Mateo Benítez (`Start Frame: public/assets/images/u01_paciente_carlos_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5 seconds each | Outputs: 1 (x1)
- Start Frame: u01_paciente_carlos_frame.jpg | SOLO IN SCENE (no doctor, no oxygen mask/hands entering frame).
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male, 34 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start speaking at 0.4s, finish cleanly by 4.3s; quiet breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual 5-second videos in parallel.

1) VIDEO u01_accion_ok.mp4 (Código Rojo START + oxígeno + traslado SEME):
Breathing slightly steadier with restrained relief, shoulders relaxing marginally while looking attentively at the camera:
"Gracias doctor, ahora entra un poco mejor el aire... me quedo quieto esperando el traslado."

2) VIDEO u01_accion_error.mp4 (Demorar traslado / dar de alta / adrenalina fuera de indicación):
Visibly more short of breath and pale, holding his right ribcage with restrained alarm looking at the camera:
"Che doctor, no puedo esperar acá... cada vez me falta más el aire y me mareo fuerte."
```

---

## 2. Lote U2 — Lucas Ferreira (`Start Frame: public/assets/images/u02_paciente_lucas_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5 seconds each | Outputs: 1 (x1)
- Start Frame: u02_paciente_lucas_frame.jpg | SOLO IN SCENE | Keep head and neck immobilized in neutral alignment.
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (young male, 24 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start speaking at 0.4s, finish cleanly by 4.3s; quiet breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual 5-second videos in parallel.

1) VIDEO u02_accion_ok.mp4 (Control de sangrado + abrigo + traslado a centro quirúrgico):
Head kept steady, breathing slightly calmer with grateful alert eyes toward the camera:
"Gracias doctor, me siento un poco menos mareado así quieto... avíseme cuando salga la ambulancia."

2) VIDEO u02_accion_error.mp4 (Esperar laboratorio / alta domiciliaria en shock):
Visibly paler and more fatigued, heavier eyelids and quick shallow breaths looking at the camera:
"No aguanto esperar análisis doctor... tengo mucho frío y se me está nublando toda la vista."
```

---

## 3. Lote U3 — Sofía Galeano (`Start Frame: public/assets/images/u03_paciente_sofia_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | Resolution: 360p | Aspect Ratio: 16:9 | Duration: 5 seconds each | Outputs: 1 (x1)
- Start Frame: u03_paciente_sofia_frame.jpg | SOLO IN SCENE (no doctor, no hands/bandages entering frame).
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (female, 29 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start speaking at 0.4s, finish cleanly by 4.3s; quiet breathing until 5.0s.
- INSTRUCTION: Generate BOTH items below as SEPARATE individual 5-second videos in parallel.

1) VIDEO u03_accion_ok.mp4 (Escena asegurada + bomberos/policía + consentimiento y atención segura):
Visibly calmer, breathing steadier with relieved polite expression looking at the camera:
"Qué tranquilidad doctor, ahora que aseguraron los cables me siento mucho más segura."

2) VIDEO u03_accion_error.mp4 (Entrar al auto sin asegurar escena / sacar fotos sin consentimiento):
Alarmed, tense expression shaking her head firmly toward the camera:
"¡No se acerque al auto todavía doctor, los cables siguen chispeando y no quiero que saquen fotos!"
```

---

## 4. Frases del Médico para Gemini Native TTS (`es-PY` · `Orus`/`Kore`)
Para cuando se conecten en `patientScenes.ts` y se generen con `scripts/generar_voces_doc_py.py`:
- **U1 (`u01_doc_*_accion_ok.mp3`):** *"Escena segura, código rojo activado y oxígeno colocado. Mateo, ¿nota que le cuesta un poco menos respirar?"*
- **U2 (`u02_doc_*_accion_ok.mp3`):** *"Sangrado controlado, abrigo colocado y traslado quirúrgico activado. Lucas, quédese quieto, ¿bajó un poco el mareo?"*
- **U3 (`u03_doc_*_accion_ok.mp3`):** *"Perímetro asegurado con bomberos y policía en camino. Sofía, con su permiso seguimos revisando el brazo, ¿está más tranquila?"*
