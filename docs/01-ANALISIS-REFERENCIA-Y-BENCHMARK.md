# Análisis de Referencia y Benchmark Internacional — SIMULACION 2027 (UPMS)

**Institución:** Universidad Privada María Serrana (UPMS) — Filial Ciudad del Este  
**Carrera:** Medicina (Facultad de Ciencias de la Salud)  
**Fecha:** 2026-12-02

---

## 1. Análisis Verificado del Sitio de Referencia (`https://dramonserathvillarreal.com/`)

Relevamiento realizado sobre el DOM en vivo y estilos computados en DevTools de la portada (`Primeros Auxilios | Dra. Monserrath Villarreal`, Cátedra de Primeros Auxilios — UPE Presidente Franco).

### 1.1 Sistema Visual y Experiencia Editorial
- **Dirección estética:** Dark-mode brutalist-editorial con *scroll-telling* inmersivo (`main.main-portada` de ~10.974px en desktop con secciones `sticky` multi-viewport y scroll suave con **Lenis**).
- **Paleta cromática observada:**
  - Fondo principal: `#000000` (superficies `#0e0b0c` y `#151112`).
  - Texto principal: `#eef4f6` / `#ffffff`; texto atenuado: `rgba(228, 238, 242, 0.62)`.
  - Acento único de emergencia: `#ff2e3b` (rojo clínico/alarma), highlight `#ff5a64`, oscuro `#7a000a`.
  - Bordes *hairline* blancos translúcidos (`9%` a `45%`), esquinas rectas (`border-radius: 0px`), `mix-blend-mode: difference` en header fijo y títulos de capítulo.
  - Fotografía B&N de alto contraste: `filter: grayscale(1) contrast(1.25) brightness(1.15)`.
- **Sistema tipográfico:**
  - Display gigante (`clamp(84px, 19.5vw, 330px)`): **Anton** uppercase con interlineado cerrado (`0.82`–`0.95`), alternando blanco sólido y contorno rojo.
  - UI, botones y navegación: **Antonio** bold uppercase con tracking amplio (`0.16em`–`0.24em`).
  - Cuerpo: **Inter** (`15px`, `line-height: 1.6`).
  - Metadatos / capítulos: **Courier New** monospace (`12px`, `letter-spacing: 0.18em`).
- **Controles persistentes:** Header fijo (`ASISTENTE`, `SALA ROJA`, menú drawer), rail lateral derecho con 6 saltos de sección (`INICIO`, `NUEVO MÓDULO`, `MÓDULOS`, `SOBRE MÍ`, `SIMULACIÓN`, `COMUNIDAD`), cinta inferior de aviso académico, mascota educativa flotante con `aria-live="polite"` y FAB circular del asistente virtual.

### 1.2 Arquitectura Funcional y Rutas Observadas
1. **Portada editorial (`/`)** con 7 bloques narrativos y showcases auto-rotativos.
2. **Módulos estructurados (6 módulos):** 01 RCP y DEA, 02 OVACE, 03 Control de Hemorragias *(disponible)*, 04 Lesiones de Tejidos Blandos, 05 Quemaduras, 06 XABCDE del Trauma.
   - Anclas del módulo completo: `/modulos/control-de-hemorragias#teoria`, `#caso`, `#flashcards`, `#evaluacion` (citando guías AHA/ARC 2024, ILCOR 2025, ERC 2025).
   - Varios módulos aparecen en estado *"Módulo en preparación"*.
3. **Suite de Simulación Clínica:**
   - `/sala-roja` (decisiones críticas con monitor dinámico)
   - `/simulador-march` (protocolo XABCDE en trauma)
   - Desfibrilador Manual y Simulador de RCP (listados en el índice de simulación)
4. **Comunidad y Práctica:** `/foro`, `/casos`, `/practica` (triaje) y `/flashcards-clinicas`.
5. **Stack técnico detectado:** React SPA (`div#root`) + Vite + Tailwind CSS + tokens estilo shadcn/ui + 5 capas CSS editoriales personalizadas + Lenis.

> **Límite del relevamiento:** Al estar deshabilitadas las herramientas de navegación (`click`/`navigate_page`) en `chrome_devtools` durante la inspección inicial, la portada fue auditada al 100% en vivo, mientras que las pantallas internas (`/sala-roja`, `/simulador-march`, `/modulos/...`, modal `ASISTENTE`) no fueron recorridas todavía.

---

## 2. Benchmark Internacional de Simulación Clínica Universitaria

Comparativa con plataformas líderes mundiales y estándares académicos para llevar el proyecto UPMS a un nivel superior:

| Plataforma / Estándar | Fortalezas Clave | Aplicación Directa en UPMS (`SIMULACION 2027`) |
|---|---|---|
| **Body Interact** | Motor fisiológico dinámico en tiempo real + *BI Studio* para autoría docente + analítica institucional. | Motor fisiológico propio que reacciona a dosis, tiempos e intervenciones + arquitectura *data-driven* editable por docentes. |
| **Full Code Medical Simulation** | Práctica deliberada ágil (web/móvil), monitor multiparamétrico vivo, desglose de acciones críticas y portafolio del estudiante. | Interfaz responsiva rápida, monitor multiparamétrico Canvas/Web Audio y evaluación de acciones críticas vs. omisiones. |
| **Oxford Medical Simulation (OMS)** | Manejo de deterioro agudo bajo presión, escenarios multi-paciente (priorización) y debriefing reflexivo guiado. | Modo Guardia / Triaje multi-paciente (START/Manchester) y sesiones guiadas en aula. |
| **Geeky Medics** | Pacientes virtuales con IA (texto/voz) y rúbricas **ECOE/OSCE** automatizadas. | Evolución del asistente a Paciente Virtual conversacional con rúbrica ECOE (anamnesis, razonamiento, seguridad). |
| **CyberPatient** | Flujo clínico completo: anamnesis -> examen físico -> estudios -> diferenciales -> conducta terapéutica. | Escenarios de ciclo clínico (7º–12º semestre) que entrenan el ciclo diagnóstico completo, no solo emergencias. |
| **AMBOSS** | Conocimiento hipervinculado entre casos, guías clínicas y banco de preguntas con detección de brechas. | Conexión automática entre errores en *Sala Roja* -> guía clínica -> mazo personal de flashcards **FSRS**. |
| **Estándares INACSL + PEARLS** | Estándar internacional de diseño de simulación, seguridad psicológica y debriefing estructurado basado en evidencia. | **Debriefing INACSL/PEARLS automático** al cierre de cada caso con línea de tiempo segundo a segundo y Acta PDF UPMS. |

---

## 3. Seis Mejoras Diferenciales para UPMS

1. **Motor Fisiológico Dinámico (no árboles estáticos A/B/C):** ECG, PA, FC, SpO2, FR, Capnografía e Índice de Shock evolucionando en vivo según tiempo e intervenciones, con trazado en Canvas y alarmas sonoras Web Audio.
2. **Debriefing Clínico Automático (INACSL / PEARLS / Plus-Delta):** Auditoría cronológica de cada decisión, demoras, errores críticos y exportación de **Acta de Simulación en PDF con sello oficial UPMS**.
3. **Paciente Virtual + Evaluador ECOE/OSCE con IA:** Entrenamiento de entrevista clínica, semiología y diagnóstico diferencial con calificación contra rúbricas estandarizadas.
4. **Aprendizaje Conectado con Repetición Espaciada (FSRS):** Cada error clínico genera refuerzo dirigido en teoría y tarjetas espaciadas.
5. **Arquitectura Data-Driven Multi-Cátedra + Studio Docente:** Separación total entre el motor y los paquetes curriculares (JSON/BD), permitiendo incorporar cualquier materia de la malla de Medicina sin reescribir código.
6. **Modo Guardia / Triaje Multi-Paciente y Aula en Vivo:** Entrenamiento de priorización real y escenarios coordinados por el docente en clase.
