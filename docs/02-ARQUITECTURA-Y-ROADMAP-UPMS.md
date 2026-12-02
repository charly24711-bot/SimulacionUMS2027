# Arquitectura y Hoja de Ruta — Portal de Simulación Clínica de Medicina UPMS (`SIMULACION 2027`)

**Institución:** Universidad Privada María Serrana (UPMS) — Filial Ciudad del Este  
**Alcance:** Portal de Simulación Clínica Multi-Cátedra orientado a la **Carrera de Medicina** (1º a 6º Año / `MED101` a Internado Rotatorio).

---

## 1. Identidad Visual Institucional (UPMS Branding System + Estética Editorial)

Se conserva la fuerza cinematográfica y editorial del formato *scroll-telling* (Lenis, tipografía display de gran formato, alto contraste, esquinas rectas en componentes editoriales y baja carga cognitiva), integrada con los tokens oficiales de la UPMS para construir una identidad propia:

| Token | Hex | Uso en la Plataforma |
|---|---|---|
| **Verde Bosque Oscuro** | `#07170e` | Fondo principal dark-mode y lienzo inmersivo |
| **Verde Institucional Primario** | `#0d2e1c` | Tarjetas principales, encabezados y contenedores académicos |
| **Verde Esmeralda Acento** | `#1b5e38` | Botones primarios, estados activos, indicadores estables |
| **Dorado UPMS Oficial** | `#c5a059` | Jerarquía institucional, bordes VIP, insignias de ciclo y sellos |
| **Dorado Claro Brillante** | `#e2c275` | Títulos destacados y acentos luminosos |
| **Blanco Nieve** | `#ffffff` | Tipografía display, títulos principales y datos críticos legibles |
| **Gris Técnico Suave** | `#a1b2a8` | Subtítulos, códigos `MEDxxx` y metadatos |
| **Rojo Emergencia Clínica** | `#ff2e3b` | Reservado exclusivamente para alertas críticas, ECG, monitor vital y *Sala Roja* |

- **Tipografía:** `Anton` / `Outfit` (display editorial y encabezados institucionales), `Antonio` (navegación y controles tácticos), `Inter` (lectura clínica y teoría) y `JetBrains Mono` (códigos `MEDxxx`, valores de signos vitales, cronómetros y actas).
- **Marca institucional:** Escudo oficial UPMS + *"Universidad Privada María Serrana • Filial Ciudad del Este — Facultad de Ciencias de la Salud · Carrera de Medicina"*.

---

## 2. Arquitectura Limpia (Clean / Hexagonal — 4 Capas)

El principio rector es **separar el motor de simulación y evaluación de los contenidos curriculares** para que la carrera de Medicina pueda escalar de 1 cátedra piloto a los 12 semestres sin reescribir código.

```text
src/
├── domain/                    # Lógica clínica pura (sin dependencias de React/UI)
│   ├── curriculum/            # Tipos de ciclos, semestres, códigos MEDxxx, prerrequisitos
│   ├── physiology/            # Motor fisiológico dinámico (hemodinamia, ventilación, ECG, farmacodinamia)
│   ├── simulation/            # Máquina de estados de escenarios (Sala Roja, MARCH/XABCDE, RCP/DEA, Triaje)
│   ├── debriefing/            # Evaluador INACSL/PEARLS, línea de tiempo, rúbricas ECOE y puntaje
│   └── study/                 # Algoritmo de repetición espaciada (FSRS), casos y evaluaciones
├── data/                      # Catálogo data-driven (JSON/TS validado con Zod)
│   ├── malla-medicina-upms.json
│   ├── courses/               # Paquetes por cátedra (ej. med303-primeros-auxilios, med901-clinica-medica)
│   └── scenarios/             # Escenarios clínicos (signos basales, intervenciones, eventos, guías)
├── application/               # Casos de uso, repositorios (LocalStorage en Fase 1 -> API/PostgreSQL en Fase 2)
└── presentation/              # UI React + Vite + Tailwind + Lenis
    ├── editorial/             # Portada inmersiva, rail lateral, header fijo, disclaimer académico
    ├── hub/                   # Explorador de la Malla Oficial de Medicina (4 ciclos + códigos MEDxxx)
    ├── modules/               # Vista de cátedra: Teoría, Casos, Flashcards FSRS, Evaluación
    ├── simulators/            # Sala Roja (Monitor Canvas + Web Audio), MARCH/XABCDE, RCP/DEA
    └── debriefing/            # Reporte cronológico INACSL/PEARLS y generador de Acta PDF UPMS
```

---

## 3. Mapa de Simulación por Ciclos de Medicina UPMS

- **Ciclo 1 · Básico (1º–4º Semestre):** `MED303 Primeros Auxilios` (RCP/DEA, OVACE, Control de Hemorragias, MARCH/XABCDE) + apoyo práctico de Fisiología I/II (`MED301`, `MED401`) y Anatomía (`MED101`, `MED201`).
- **Ciclo 2 · Preclínico (5º–6º Semestre):** Fisiopatología I/II (`MED507`, `MED606`) y Farmacología I (`MED605`) conectadas a respuestas hemodinámicas en monitor.
- **Ciclo 3 · Semiológico y Especialidades (7º–8º Semestre):** Semiología Médica/Quirúrgica (`MED702`, `MED703`, `MED803`, `MED804`), Toxicología (`MED801`), Radiología (`MED802`), Neumología (`MED805`).
- **Ciclo 4 · Clínico e Internado Rotatorio (9º–12º Semestre):** Clínica Médica (`MED901`, `MED1001`), Clínica Quirúrgica/Anestesiología (`MED902`, `MED1002`), Pediatría (`MED903`, `MED1003`), Gineco-Obstetricia (`MED904`, `MED1004`), Traumatología (`MED906`) e Internado Rotatorio (HDMG, HRCDE, HDPF, HDH) integrados en **Sala Roja** y **ECOE**.

---

## 4. Hoja de Ruta en 3 Fases

### Fase 1 — MVP Demostrable a Autoridades UPMS (Frontend React + Vite + TypeScript + Tailwind + Lenis)
- Portada editorial inmersiva con identidad UPMS y navegación persistente.
- Explorador interactivo de la **Malla Curricular Oficial de Medicina UPMS** (`MED101`–Internado).
- **Cátedra piloto 100% operativa:** `MED303 Primeros Auxilios` (Teoría basada en guías AHA/ILCOR/ERC, Casos clínicos, Flashcards FSRS vinculadas a errores y Evaluación).
- **Sala Roja v1:** Monitor multiparamétrico en vivo (ECG Canvas + Web Audio + PA/FC/SpO2/FR/Capnografía/Índice de Shock) + motor fisiológico dinámico + 2–3 escenarios críticos base (Hemorragia masiva/Shock hipovolémico, Paro cardiorrespiratorio FV/TV, Anafilaxia o Shock séptico).
- **Simulador MARCH / XABCDE** en trauma.
- **Debriefing INACSL/PEARLS** con línea de tiempo cronológica y exportación de **Acta PDF UPMS**.

### Fase 2 — Plataforma Docente, Persistencia y Expansión Multi-Cátedra
- Backend API + PostgreSQL + despliegue Docker en **TrueNAS SCALE UPMS**.
- Autenticación y roles (*Estudiante*, *Docente*, *Coordinación Académica*).
- **Studio Docente:** editor visual para crear/modificar módulos, preguntas, escenarios y rúbricas sin código.
- Analítica longitudinal por estudiante, sección y cohorte + expansión a Semiología, Toxicología, Clínica Médica, Quirúrgica, Pediatría y Gineco-Obstetricia.

### Fase 3 — Nivel Internacional (IA + Multi-Paciente + Aula Viva)
- **Paciente Virtual conversacional con IA** (texto y voz) + evaluador ECOE automatizado.
- **Modo Guardia Multi-Paciente** (Triaje START / Manchester simultáneo).
- **Modo Aula en Vivo:** el docente inyecta eventos fisiológicos en tiempo real a sesiones grupales.
