# Estándar Oficial de Prompts de Vídeo — Google Flow (UPMS MED-303)

Reglas fijas acordadas para todos los módulos de pacientes de `Simulación 2027` (actuales y futuros):

1. **Modelo y formato:** siempre **Veo 3.1 - Lite**, resolución **`720p`**, proporción **`16:9`**, duración **`8 s`** (fotograma inicial = imagen base del paciente).
2. **Continuidad visual y encuadre:** generar primero **1 sola Imagen Base 16:9** (`public/assets/images/uXX_paciente_<nombre>_frame.jpg`) y usar **esa misma imagen como Start Frame** en todos los clips del módulo. Plano medio-corto continuo, sin cortes de cámara, sin música y sin subtítulos quemados.
3. **Paciente siempre solo en escena:** no debe entrar ningún médico, enfermero, bombero, paramédico, hombro, mano, silueta ni sombra en el cuadro ni en los bordes. El interlocutor permanece siempre fuera de cámara.
4. **Actuación contenida:** emociones realistas y sutiles acordes a cada cuadro clínico; nunca exageradas ni teatrales.
5. **Apertura silenciosa obligatoria (`idle`):** todos los módulos arrancan con el paciente en **modo espera silenciosa (`uXX_idle.mp4`)** sin hablar, dejando al alumno iniciar la primera interacción. Si el alumno tarda más de 8 s sin interactuar, el sistema le indica iniciar la entrevista.
6. **Voces, acentos y Jopara fluido:**
   - **Pacientes en Google Flow:** registro claro y natural de **español paraguayo de Ciudad del Este** (pronunciación palatal suave de `ll` y `y`, nunca `"sh"` porteña ni acento de España).
   - **Regla de Jopara natural (sin artificialidad):** mantener español paraguayo fluido en la mayoría de las frases e incluir **solo 2 o 3 guiños Jopara fonéticamente transparentes por módulo** (`che doctor`, `ayúdeme na`, `tranquilo nomás`, `hasyeterei`, `peligrosoiterei`, `acá`, `colectivo`). Evitar guaraní denso con fonemas nasales/glotalizados (`Ndaikatúi`, `Heẽ`, `Nahániri`, `Mba'e piko`, `Che ánga`) que los modelos de video IA pronuncian de forma robótica.
   - **Interlocución del médico / médica (MP3 `edge-tts`):** siempre **español neutro mexicano (`es-MX-JorgeNeural` y `es-MX-DaliaNeural`)**, con frases ágiles de **`3.5–5.5 s`**.
7. **Tiempo de habla:** empezar a hablar en `0.5 s` y terminar la frase completa antes de `6.5 s`; mantener silencio/respiración natural en `6.5–8.0 s` para que nunca se corte el audio.
8. **Estructura clínica obligatoria (11 clips por módulo):**
   - **1 `uXX_idle.mp4` (espera silenciosa sin voz)** + **10 respuestas** (**5 críticas + 2 secundarias + 3 distractores**).
   - Verificadas siempre contra [programa-med303-primeros-auxilios.json](../data/programa-med303-primeros-auxilios.json) y [03-MALLA-CURRICULAR-MEDICINA-UPMS.md](./03-MALLA-CURRICULAR-MEDICINA-UPMS.md) al nivel de 3° Semestre de Medicina.
9. **Generación en lote en Flow:** incluir siempre el encabezado `BATCH GENERATION PARAMETERS` indicando explícitamente que genere **vídeos individuales separados en paralelo** (sin mezclarlos).
