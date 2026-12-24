# Prompts Google Flow — Clips de Consecuencia de Maniobras Urgentes (Opción A · Unidades 7 a 11)

> **Perfil económico validado (`5 puntos/clip` · 10 clips = `50 puntos` totales):**
> **`Omni 1.2 Flash` · `Resolution: 360p` · `Aspect Ratio: 16:9` · `Duration: 5 seconds` · `Outputs: 1 (x1)`**
> **Regla SOLO IN SCENE:** paciente completamente solo en cuadro (sin manos, férulas, mascarillas ni personal entrando).

---

## 1. Lote U7 — Andrés Giménez (`Start Frame: public/assets/images/u07_paciente_andres_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | 360p | 16:9 | 5 seconds each | Outputs: 1 (x1)
- Start Frame: u07_paciente_andres_frame.jpg | SOLO IN SCENE (no doctor, no hands, no splint entering frame).
- Voice & Accent: Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male, 38 years old, soft palatal "ll"/"y", never Argentine "sh").
- Timing: Start at 0.4s, finish by 4.3s; quiet breathing until 5.0s.

1) VIDEO u07_accion_ok.mp4 (Inmovilización correcta + control neurovascular):
Relaxed shoulders, relieved expression looking at the camera:
"Sí doctor, ahora que el brazo quedó firme duele menos y siento bien todos los dedos."

2) VIDEO u07_accion_error.mp4 (Tracción manual o vendaje apretado):
Sharp restrained wince, anxious eyes on the camera:
"¡Ay doctor, no estire el brazo que me dio un dolor terrible y se me durmieron los dedos!"
```

---

## 2. Lote U8 — Jorge Vera (`Start Frame: public/assets/images/u08_paciente_jorge_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | 360p | 16:9 | 5 seconds each | Outputs: 1 (x1)
- Start Frame: u08_paciente_jorge_frame.jpg | SOLO IN SCENE (no doctor, no hands, no mask entering frame).
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (male, 41 years old, hoarse raspy voice).
- Timing: Start at 0.4s, finish by 4.3s; quiet breathing until 5.0s.

1) VIDEO u08_accion_ok.mp4 (Oxígeno alto flujo + traslado prioritario):
Slightly steadier breathing, relieved hoarse voice:
"Sí doctor, con el oxígeno entra algo más de aire, aunque la garganta sigue muy áspera."

2) VIDEO u08_accion_error.mp4 (Hielo directo / romper ampollas / alta):
Visibly more strained hoarse breathing, alarmed eyes:
"¡No me ponga hielo doctor, me arde el doble y me cuesta más tragar saliva!"
```

---

## 3. Lote U9 — Gabriel Acosta (`Start Frame: public/assets/images/u09_paciente_gabriel_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | 360p | 16:9 | 5 seconds each | Outputs: 1 (x1)
- Start Frame: u09_paciente_gabriel_frame.jpg | SOLO IN SCENE (no doctor, no syringe/hands entering frame).
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (young male, 21 years old).
- Timing: Start at 0.4s, finish by 4.3s; quiet breathing until 5.0s.

1) VIDEO u09_accion_ok.mp4 (Adrenalina IM + O₂ alto flujo):
Less panicked breathing, visible early relief looking at the camera:
"Sí doctor... ya entra un poco más de aire y siento menos apretada la garganta..."

2) VIDEO u09_accion_error.mp4 (Antihistamínico oral / poner de pie):
Alarmed pale breathless urgency staying on stretcher:
"No puedo tragar pastillas doctor... se me cierra la garganta del todo y me desmayo..."
```

---

## 4. Lote U10 — Camila Rojas (`Start Frame: public/assets/images/u10_paciente_camila_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | 360p | 16:9 | 5 seconds each | Outputs: 1 (x1)
- Start Frame: u10_paciente_camila_frame.jpg | SOLO IN SCENE (no doctor, no midwife, no hands entering frame).
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (female, 27 years old).
- Timing: Start at 0.4s, finish by 4.3s; calm breathing until 5.0s.

1) VIDEO u10_accion_ok.mp4 (Recepción limpia + equipo obstétrico + APGAR):
Calm relieved smile, steady paced breathing toward the camera:
"Gracias doctor, me quedo más tranquila sabiendo que está todo listo para recibir a mi bebé."

2) VIDEO u10_accion_error.mp4 (Cruzar piernas / caminar / frenar parto):
Strained intense contraction discomfort, urgent gaze at the camera:
"¡No puedo aguantar doctor, el bebé ya está bajando y me duele muchísimo!"
```

---

## 5. Lote U11 — Ramón Paredes (`Start Frame: public/assets/images/u11_paciente_ramon_frame.jpg`)

```text
BATCH GENERATION PARAMETERS (APPLY TO BOTH VIDEOS BELOW):
- Model: Omni 1.2 Flash | 360p | 16:9 | 5 seconds each | Outputs: 1 (x1)
- Start Frame: u11_paciente_ramon_frame.jpg | SOLO IN SCENE | Keep head 100% immobilized inside the cervical collar.
- Voice & Accent: Authentic Paraguayan Spanish from Ciudad del Este, Paraguay (male, 45 years old).
- Timing: Start at 0.4s, finish by 4.3s; steady breathing until 5.0s.

1) VIDEO u11_accion_ok.mp4 (Restricción en bloque + collarín + traslado especializado):
Head completely still, calm reassuring gaze upward:
"Sí doctor, respiro bien y muevo los pies despacio; me siento más seguro así sin mover la cabeza."

2) VIDEO u11_accion_error.mp4 (Sentarlo / auto particular / rotar cabeza):
Head completely still, alarmed tense expression:
"¡No me siente doctor, apenas me tocan el cuello me corre una descarga por los brazos!"
```
