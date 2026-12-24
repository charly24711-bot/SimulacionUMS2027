# Proyecto Integral: Estación y Plataforma de Simulación Clínica UPMS (`SIMULACION 2027`)

**Institución:** Universidad Privada María Serrana (UPMS) — Filial Ciudad del Este  
**Facultad / Carrera:** Facultad de Ciencias de la Salud · Carrera de Medicina  
**Infraestructura Objetivo:** Servidor TrueNAS SCALE (`192.168.3.4`, `Serranapool` ZFS) + Estaciones Físicas Kiosco con Pantalla y Auricular con Micrófono  
**Estándares de Referencia:** INACSL Healthcare Simulation Standards of Best Practice · Debriefing PEARLS · Guías AHA/ARC 2024 · ILCOR 2025 · ERC 2025 · ATLS 10ª ed. · PHTLS · WAO · Modelo funcional inspirado y superado sobre **Body Interact™**, **Full Code**, **Geeky Medics** y **AMBOSS**.

---

## 1. Visión Ejecutiva del Proyecto

Construir el **Sistema Institucional de Simulación Clínica de Medicina UPMS**, combinando:
1. **Un software web de simulación clínica de nivel internacional**, diseñado bajo arquitectura limpia (*Clean / Hexagonal*) y totalmente *data-driven* para escalar a todas las cátedras clínicas de la carrera de Medicina (basado internamente en la Malla Curricular Oficial 2026 por Competencias y el Plan Vigente `MED101–MED1106`).
2. **Estaciones físicas dedicadas ("Cabinas / Boxes de Simulación UPMS")**, donde el estudiante de Medicina se sienta frente a una pantalla clínica, se coloca un **auricular con micrófono** y realiza un encuentro clínico realista de principio a fin: interroga por voz al paciente, lo ausculta, pide estudios, indica fármacos y procedimientos, estabiliza emergencias bajo reloj y genera automáticamente su **Acta Oficial de Debriefing INACSL/PEARLS** archivada en el servidor institucional.

**Ventaja estratégica institucional:** Replica y adapta a la realidad paraguaya/UPMS el valor pedagógico de plataformas comerciales de alto costo (como *Body Interact™*), a una fracción mínima del presupuesto, con 100% soberanía de datos en `TrueNAS SCALE`, participación audiovisual de **médicos docentes reales de la UPMS** y trazabilidad cuantitativa directa para procesos de evaluación y acreditación **ANEAES**.

---

## 2. Arquitectura Física: Cabina / Estación de Simulación Clínica UPMS

### 2.1 Diseño de la Estación (Por Puesto)
Cada puesto está pensado para instalarse en el Laboratorio de Simulación Clínica o Biblioteca Médica (escalable a 2, 4 o 6 boxes simultáneos):

| Componente | Especificación Recomendada | Función en la Experiencia |
|---|---|---|
| **Mueble / Cabina** | Escritorio o caja semi-cerrada acústica con ventilación y compartimento con llave | Aísla visual y acústicamente al estudiante para recrear un box de guardia real; protege cableado y hardware. |
| **Pantalla Clínica** | Monitor 27"–32" Full HD o TV 32"–43" con **marco infrarrojo táctil USB** (o monitor + mouse ergonómico) | Presenta la **Mesa Clínica Interactiva**, el paciente realista, el monitor multiparamétrico y los estudios. |
| **Auricular con Micrófono** | Headset USB con micrófono direccional con cancelación de ruido y almohadillas de cuero sintético (lavables con alcohol 70%) | Inmersión total: voz humana del paciente, ruidos de auscultación pulmonar/cardíaca en estéreo y alarmas del monitor, sin contaminar el aula. |
| **Cómputo Local** | Mini-PC silenciosa (Intel N100/i3/i5, 8–16 GB RAM) o notebook en modo estación | Ejecuta Chromium en **modo Kiosco pantalla completa** (sin acceso a Windows ni navegador libre), apuntando al servidor local UPMS. |
| **Identificación Rápida** | Ingreso por número de documento/cédula (o lector QR/carnet estudiantil en Fase 3) | Asocia cada simulación y Acta PDF al estudiante, cátedra y sección correspondiente. |

### 2.2 Operación en Modo Kiosco (Protocolo Laboratorio)
- Arranque directo en pantalla completa hacia `http://192.168.3.4:<puerto>` (siguiendo el estándar `truenas-devops`).
- **Botón Push-to-Talk ("Mantener para hablar")** grande en pantalla (y tecla `Espacio` / pedal opcional) para evitar disparos accidentales por ruido de compañeros cercanos.
- **Auto-reseteo de sesión:** tras finalizar el Debriefing o tras 3 minutos de inactividad, la estación limpia el estado y vuelve a la pantalla de bienvenida lista para el siguiente estudiante.

---

## 3. Arquitectura Funcional del Software (Modelo Body Interact™ + Diferenciadores UPMS)

El núcleo interactivo de la **Mesa Clínica UPMS** integra las **7 herramientas clínicas estándar de Body Interact™**, enriquecidas con IA conversacional real, escenas audiovisuales con rostro/voz humana y aprendizaje conectado por repetición espaciada (**FSRS**).

### 3.1 Las 7 Herramientas de la Barra Clínica Inferior (Durante la Simulación)

| # | Herramienta | Cómo Trabaja en el Simulador UPMS | Impacto Pedagógico |
|---|---|---|---|
| **1** | **Diálogos (Anamnesis por Voz e IA)** | Botón *Push-to-Talk* o texto libre conectado a **Gemini (`gemini-3.5-flash-lite` / `gemini-4-hydrogen`)** en personaje clínico + **voz humana de estudio (`Gemini TTS`)**. Incluye también opción de preguntas rápidas guiadas y comunicación con acompañantes/paramédicos. | Entrena anamnesis real (SAMPLE / OPQRST) y comunicación médica sin menús artificiales cerrados. |
| **2** | **Examen Físico (ABCDE + Auscultación)** | Exploración interactiva sobre el cuerpo del paciente siguiendo secuencia **XABCDE / ABCDE**: **estetoscopio arrastrable** sobre focos pulmonares y cardíacos con **audio estéreo real** (murmullo normal, abolición unilateral en neumotórax, sibilancias en anafilaxia, crepitantes, soplos), reflejo pupilar y Glasgow, palpación abdominal, llenado capilar e inspección de heridas. | Desarrolla semiología práctica real a través del auricular y la observación visual. |
| **3** | **Monitorización Multiparamétrica** | Monitor clínico 60 fps en tiempo real (Canvas + Web Audio): trazado **ECG Derivación II**, **pletismografía SpO₂**, **capnografía EtCO₂**, **PA sistólica/diastólica/PAM**, **FC**, **FR**, **Temperatura**, **Glasgow**, **Índice de Shock** y pérdida hemática acumulada. El estudiante decide cuándo conectar los electrodos, el oxímetro y el manguito de presión. | Enseña lectura dinámica de tendencias y reconocimiento temprano de descompensación. |
| **4** | **Pruebas Diagnósticas (Labs, ECG e Imágenes)** | Solicitud de estudios con **tiempo realista de demora** (acelerable con control de tiempo): **ECG de 12 derivaciones** desplegable sobre la mesa (IAM con supra-ST, FV, TV, FA, bradicardia), **laboratorios** (hemograma, gasometría arterial, lactato, troponinas, glucemia capilar, tipificación) e **imágenes clínicas** (Rx de tórax, TC de cráneo, ecografía FAST). | Entrena criterio diagnóstico y uso racional de estudios (penaliza pedir Rx antes de descomprimir un neumotórax a tensión). |
| **5** | **Intervenciones y Procedimientos** | Ejecución directa de maniobras críticas: control de hemorragia (presión directa, torniquete con registro de hora, empaquetamiento), vía aérea (tracción mandibular, cánula orofaríngea, aspiración, BVM, intubación), respiración (O₂ con cánula/máscara reservorio, descompresión torácica con aguja, parche oclusivo de 3 lados), circulación (accesos IV gruesos, RCP con ritmo, DEA/Desfibrilador manual con energía seleccionable), inmovilización cervical y manta térmica. | Evalúa secuencia crítica, destreza de priorización y tiempos reales de respuesta. |
| **6** | **Medicación (Fármaco, Dosis y Vía)** | Menú farmacológico estructurado donde el estudiante elige **fármaco + dosis + vía (IV / IM / IO / VO / Nebulizada)** (ej.: adrenalina IM 0.5 mg en anafilaxia vs. adrenalina IV 1 mg en paro, cristaloides tibios, ácido tranexámico, amiodarona, salbutamol, analgésicos). El motor aplica farmacodinamia real y penaliza vías erróneas, sobredosis o contraindicaciones. | Conecta Farmacología y Fisiopatología directamente con el cambio en el monitor vital. |
| **7** | **Llamar / Interconsulta / Derivación (SBAR)** | Teléfono clínico para activar **Código Azul**, solicitar **Cirugía / UTI / Hemodinamia / Banco de Sangre / Quirófano** o realizar el pase de guardia estructurado bajo método **SBAR** (*Situación, Antecedentes, Evaluación, Recomendación*). | Entrena trabajo interprofesional y comunicación clínica segura. |

### 3.2 Motor Fisiológico Dinámico y Control de Tiempo
- **Fisiopatología continua (no árboles rígidos):** Si un paciente tiene hemorragia arterial activa, neumotórax a tensión, anafilaxia o FV, su estado empeora segundo a segundo hasta el paro si el estudiante duda o aplica una conducta contraindicada.
- **Controles de simulación:** Reloj clínico visible (ej. ventana de 10 minutos), **Pausa docente** (para discutir en clase sin que el paciente fallezca), **Avance rápido (2x)** cuando se esperan resultados de laboratorio y **Indicador de eventos** en tiempo real.

### 3.3 Capa Audiovisual Realista con Identidad UPMS
- **Videos de apertura y reacción (Google Flow / Veo):** Escenas fotorrealistas en 16:9 generadas a partir de fotogramas de **actores/pacientes voluntarios y 3–4 médicos docentes reales de la UPMS** (con consentimiento institucional de imagen).
- **Flujo híbrido sin costos recurrentes de video:**
  1. Al abrir el caso, el video realista de 8–10 segundos presenta al paciente hablándole al estudiante.
  2. Al finalizar la introducción, la escena permanece viva en pantalla mientras el estudiante realiza la **entrevista libre por voz/texto con Gemini AI + voz humana Gemini TTS**.
  3. Los docentes reales de la UPMS pueden introducir las cátedras o cerrar el Debriefing con recomendaciones clínicas institucionales.

### 3.4 Debriefing Automatizado INACSL / PEARLS + Conexión FSRS
Al cerrar cada simulación, la estación presenta automáticamente:
1. **Calificación Institucional UPMS:** Puntaje global (0–100%), umbral aprobatorio oficial del **60%** y **Escala UPMS 1 a 5** (`0–59: 1`, `60–69: 2`, `70–79: 3`, `80–90: 4`, `91–100: 5`).
2. **Desglose por Dominio Clínico (estilo Body Interact):** Evaluación separada de *Anamnesis*, *Examen Físico*, *Diagnóstico/Pruebas*, *Manejo Terapéutico* y *Seguridad del Paciente*.
3. **Línea de Tiempo Cronológica:** Registro exacto (`mm:ss`) de cada acción, omisión crítica, demora y su impacto inmediato en los signos vitales, con citación de guías clínicas (AHA/ILCOR/ERC/ATLS/WAO).
4. **Reflexión Estructurada PEARLS:** Fases de *Reacción*, *Descripción*, *Análisis de Brechas* y *Síntesis*.
5. **Integración con Flashcards FSRS:** Cada error cometido inyecta automáticamente tarjetas de refuerzo prioritario en el mazo personal de estudio del alumno.
6. **Acta Oficial PDF UPMS:** Documento imprimible y almacenable en el servidor TrueNAS con escudo UPMS, datos del estudiante, nota y espacio de validación docente.

### 3.5 UPMS SimStudio (Módulo Docente y Analítica ANEAES — Fase 4)
- **Editor de Escenarios sin código:** Permite a cada cátedra crear o ajustar casos clínicos (perfil del paciente, signos vitales iniciales, claves de anamnesis, audios de auscultación, ECG/Rx, acciones críticas y rúbricas ECOE) mediante formularios validados.
- **Tablero de Cohorte:** Métricas de desempeño por curso, sección y competencia para respaldo directo de auditorías académicas y acreditación ANEAES.

---

## 4. Arquitectura Técnica y Despliegue en TrueNAS SCALE (`192.168.3.4`)

Hardware real verificado del servidor institucional UPMS (`192.168.3.4`):
- **CPU:** Intel Core i5-3470S (4 núcleos / 4 hilos) · **RAM:** 15 GiB (`8.2 GiB` libres) · **Storage:** `Serranapool` ZFS con **1.7 TB disponibles**.

### Diseño de Despliegue Óptimo (Cero Sobrecarga al Servidor)
```text
[Cabinas Kiosco UPMS (Chromium Fullscreen + Auricular USB)]
                     │  (LAN gigabit)
                     ▼
[TrueNAS SCALE 192.168.3.4 — Docker Compose en /mnt/Serranapool/APPS/simulacion_upms]
  ├── Contenedor Web + API Proxy (Node.js / Nginx — ~50 MB RAM, < 1% CPU)
  │     ├── Sirve Frontend React/Vite + Videos MP4 + Audios Auscultación + Imágenes ECG/Rx
  │     ├── Proxy seguro /api/patient/chat y /api/patient/tts (API Key protegida en .env)
  │     └── Persistencia de Actas INACSL y analítica en PostgreSQL / SQLite sobre ZFS
  └── Salida HTTPS liviana únicamente para llamadas de texto/voz a Gemini Cloud API
```

- **Por qué no usar IA local (Ollama) en este TrueNAS:** el hardware verificado (i5-3470S sin AVX2 + GTX 750 sin CUDA activo) no soporta inferencia LLM concurrente para múltiples cabinas; el proxy liviano hacia **Gemini Cloud** mantiene el consumo del servidor debajo del 1% de CPU con respuestas < 1 segundo para múltiples cabinas simultáneas.

---

## 5. Estado Actual y Plan Maestro de Implementación por Fases

### Fase 1 — Núcleo Operativo Base *(Completado — Subido a `SimulacionUMS2027.git`)*
- [x] Arquitectura limpia en 4 capas (React + Vite + TypeScript + Tailwind + Vitest).
- [x] Portada editorial inmersiva con identidad oficial UPMS (`#07170e`, `#0d2e1c`, `#1b5e38`, `#c5a059`, rojo `#ff2e3b` clínico).
- [x] Cátedra piloto `MED303` Primeros Auxilios / SVB con 11 unidades oficiales, Casos Clínicos, Flashcards FSRS y Evaluación UPMS (escala 1–5).
- [x] Motor fisiológico dinámico + Monitor multiparamétrico Canvas 60 fps + Web Audio.
- [x] Sala Roja (3 escenarios críticos) + Simulador MARCH/XABCDE + Debriefing INACSL/PEARLS con Acta PDF UPMS.
- [x] Primer fotograma clínico fotorrealista UPMS + Proxy seguro local (`server/api-proxy.mjs`) con **IA real Gemini** y **voz humana de estudio Gemini TTS**.

### Fase 2 — Mesa Clínica Interactiva tipo Body Interact™ + Modo Cabina Kiosco *(Próxima etapa desde Nitro 5)*
- [ ] **Nueva vista "Mesa Clínica Fullscreen"**: paciente central interactivo + barra inferior de herramientas (*Diálogos, Examen Físico, Monitor, Pruebas, Intervenciones, Llamar/SBAR*) + **panel de Reconocimiento** (hallazgos y conducta).
- [ ] **Examen Físico interactivo con audio real en auriculares:** estetoscopio arrastrable sobre focos pulmonares y cardíacos con sonidos clínicos reales + examen pupilar + llenado capilar.
- [ ] **Módulo de Pruebas Diagnósticas:** visor interactivo de tira de **ECG 12 derivaciones**, panel de laboratorios con tiempo realista y visor de **Rx de tórax / FAST**.
- [ ] ~~**Módulo de Medicación por Dosis y Vía:**~~ **Descartado (Decisión D1, 2026-12-10)** — la cátedra no evalúa prescripción; el foco es reconocimiento clínico. Ver [docs/00-CONCEPTO-GUIA-PROYECTO.md](00-CONCEPTO-GUIA-PROYECTO.md).
- [x] **Rúbrica de Reconocimiento Clínico (M1 · implementado 2026-12-10):** `src/domain/dialogue/anamnesisScoring.ts` puntúa cobertura de preguntas críticas, preguntas irrelevantes y brechas; el encuentro muestra el informe al cerrar la anamnesis y lo persiste en `/api/recognition`; el tablero docente agrega cobertura promedio y brechas más frecuentes del curso. Tests: `anamnesisScoring.test.ts` (9 casos).
- [x] **Marcado de Hallazgos (M2 · implementado 2026-12-10):** `src/domain/dialogue/findingRecognition.ts` mide recuperación de hallazgos clave, precisión y falsos positivos; los tres casos MED303 tienen hallazgos con preguntas disparadoras; pestaña "Hallazgos" en el encuentro; informe de cierre y tarjeta "Hallazgos reconocidos (M2)" en el tablero docente. Tests: `findingRecognition.test.ts` (13) + `findingRecognitionData.test.ts` (5).
- [x] **Evaluación pupilar como decisión (2026-12-11):** se reemplazó el selector de milímetros (falsa precisión) por dos decisiones clínicas —simétricas/asimétricas y reactivas/arreactivas— con feedback atado al caso y énfasis en el signo de herniación en trauma; se persiste en el informe y en el CSV. Tests: glasgowScale.test.ts (+4).
- [x] **Conducta y Activación del SEME (M3 · implementado 2026-12-10):** `src/domain/simulation/conducta.ts` evalúa la decisión final con validación de secuencia (no se activa el SEME antes de asegurar la escena), penaliza acciones riesgosas y admite "no intervenir" como conducta correcta; los tres casos tienen 5–6 conductas con cita de guía; pestaña "Conducta" con feedback al elegir; informe de cierre y campos en la exportación CSV. Tests: `conducta.test.ts` (7) + `conductaData.test.ts` (4).
- [ ] **Módulo Llamar / SBAR:** interconsultas y derivación estructurada.
- [ ] **Modo Cabina Kiosco:** pantalla de inicio rápido con Cédula del estudiante, botón grande **Push-to-Talk** optimizado para auricular USB, control de pausa/velocidad y reseteo automático entre alumnos.

### Fase 3 — Producción Audiovisual Realista UPMS + Despliegue TrueNAS
- [ ] Integración de clips `.mp4` realistas generados en **Google Flow / Veo** (paciente + 3 a 4 médicos docentes reales de UPMS).
- [ ] Backend persistente (SQLite/PostgreSQL) guardando automáticamente todas las Actas INACSL/PEARLS y tiempos de práctica en `Serranapool`.
- [ ] Empaquetado `Dockerfile` + `docker-compose.yml` y despliegue en `192.168.3.4` según SOP `truenas-devops`.
- [ ] Prueba piloto en la primera cabina física con pantalla táctil/monitor y auricular USB.

### Fase 4 — UPMS SimStudio y Escala Multi-Cátedra de Medicina
- [ ] **UPMS SimStudio:** editor visual docente para cargar nuevos casos sin programar.
- [ ] **Tablero de Analítica de Cohorte (ANEAES):** reportes exportables de competencias clínicas por cátedra, semestre y estudiante.
- [ ] **Expansión a cátedras clínicas superiores:** Semiología Médica/Quirúrgica, Toxicología, Neumología, Clínica Médica I–II, Clínica Quirúrgica/Anestesiología, Pediatría, Gineco-Obstetricia e Internado Rotatorio (Emergencias).
- [ ] **Modo Guardia Multi-Paciente:** gestión simultánea de 3 a 5 pacientes con triaje START / Manchester.
