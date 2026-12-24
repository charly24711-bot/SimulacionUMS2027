# Estándar Oficial de Prompts de Vídeo — Google Flow (UPMS MED-303)

Reglas fijas validadas en producción real para todos los módulos de pacientes de `Simulación 2027` (actuales y futuros):

1. **Modelo, resolución y costo validado (8 puntos por clip):**
   - **Diálogo e `idle` (11 clips por módulo):** siempre **`Omni 1.2 Flash`**, resolución **`360p`** (explícito en el prompt para evitar que tome `720p` de 24 puntos), proporción **`16:9`**, duración **`8 s`**, **`Outputs per prompt: 1 (x1)`** → **8 puntos exactos por video** (`1 punto/s`).
   - **Maniobras, Glasgow y clips de acción Opción A:** **`Omni 1.2 Flash`**, resolución **`360p`**, proporción **`16:9`**, duración **`5 s`**, **`Outputs per prompt: 1 (x1)`** → **5 puntos exactos por video**.
   - **Por qué `Omni 1.2 Flash` y NO `Veo 3.1 - Lite`:** `Omni 1.2 Flash` mantiene la tonada paraguaya natural de la Unidad 2 sin caer en acento colombiano y cuesta 8 puntos en `360p · 8 s`.
2. **Continuidad visual y encuadre:** generar primero **1 sola Imagen Base 16:9** (`public/assets/images/uXX_paciente_<nombre>_frame.jpg`) con fisionomía paraguaya natural y usar **esa misma imagen como Start Frame** en todos los clips del módulo. Plano medio / medio-corto continuo, sin cortes de cámara, sin música y sin subtítulos quemados.
3. **Paciente siempre solo en escena:** no debe entrar ningún médico, enfermero, bombero, paramédico, compañero, hombro, mano, dispositivo médico, silueta ni sombra en el cuadro ni en los bordes.
4. **Actuación contenida:** emociones realistas y sutiles acordes a cada cuadro clínico; nunca exageradas ni teatrales.
5. **Apertura silenciosa obligatoria (`idle`):** todos los módulos arrancan con el paciente en **modo espera silenciosa (`uXX_idle.mp4`)** sin hablar, dejando al alumno iniciar la primera interacción.
6. **Directiva exacta de Voz y Acento (fórmula validada de Unidad 2 y `u04_q1`):**
   - Copiar siempre la fórmula exacta que evita acentos ajenos y dicción robótica (y **NUNCA** mencionar la palabra `"Colombian"` ni `"Paisa"` en negativo por efecto *elefante rosa*):
     `Authentic Paraguayan Spanish / Guaraní-Jopara cadence from Ciudad del Este, Paraguay (male/female voice, soft palatal "ll" and "y" pronunciation typical of Paraguay, natural pained slightly breathless rhythm, never Argentine "sh" and never Spain Spanish) with natural lip sync`
   - Redactar los diálogos en **español paraguayo fluido y cotidiano** (sin palabras guaraníes largas o glotalizadas que rompan el TTS del modelo).
   - **Interlocución del médico / médica (MP3 `edge-tts`):** siempre **`es-MX-JorgeNeural`** y **`es-MX-DaliaNeural`** a velocidad natural **`+0%`** (`24 kHz · 48 kbps`), con frases coloquiales cortas llamando al paciente por su nombre (`3.5–5.5 s`), igual que en la Unidad 2.
7. **Tiempo de habla:** empezar a hablar en `0.5 s` y terminar la frase completa antes de `6.5 s`; mantener silencio/respiración natural hasta `8.0 s` para que nunca se corte el audio.
8. **Estructura clínica obligatoria (11 clips base + 5 maniobras + 2 acciones Opción A):**
   - **1 `uXX_idle.mp4`** + **10 respuestas** (**5 críticas + 2 secundarias SAMPLE + 3 distractores**), verificadas al nivel de **2º Año Medicina (`MED303`)**.
   - **Generación en lote en Flow:** incluir siempre `BATCH GENERATION PARAMETERS` con `Resolution: 360p` y `Outputs per prompt: 1 (x1)` pidiendo **vídeos individuales separados en paralelo**.
