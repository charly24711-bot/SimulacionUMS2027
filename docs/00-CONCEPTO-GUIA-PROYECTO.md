# Concepto Guía del Proyecto — Ecosistema de Simulación Clínica de Bucle Cerrado UPMS (`SIMULACION 2027`)

> **Documento Rector (North Star):** Toda decisión de diseño, arquitectura, interfaz y desarrollo en `SIMULACION 2027` debe alinearse a este concepto guía para mantener foco, viabilidad técnica y máximo impacto pedagógico en la Carrera de Medicina de la **Universidad Privada María Serrana (Filial Ciudad del Este)**.

---

## 1. Principio Central: El Bucle Cerrado de Datos Clínicos

El proyecto **no** es ni una web estática de apuntes ni un simulador aislado en una sala sin seguimiento. Es un **Ecosistema de Bucle Cerrado** donde la práctica, el refuerzo estudiantil y la gestión docente están conectados en tiempo real sobre una **única base de datos institucional**:

```text
[1. CABINA KIOSCO EN LABORATORIO]  ──►  [2. BACKEND CENTRAL (TrueNAS)]  ──►  [3. TABLERO DOCENTE EN VIVO]
   (Flujo clínico tipo Body Interact         (Base de datos + API +               (Al terminar la clase, el profesor
    con pantalla + auricular/mic)             Actas INACSL/PEARLS)                 ve exactamente qué falló el curso)
                                                       │
                                                       ▼
                                         [4. PORTAL DE REFUERZO ALUMNO]
                                            (Web/Móvil: unidades débiles +
                                             Flashcards FSRS sobre sus errores)
```

1. **Práctica en Cabina Kiosco (Laboratorio UPMS):** El estudiante ingresa con su cédula, se coloca el auricular con micrófono y resuelve un caso clínico realista bajo reloj (diálogo libre por voz con IA + voz humana, examen físico ABCDE con auscultación real, monitor multiparamétrico vivo, pruebas ECG/labs/Rx, procedimientos, medicación por dosis/vía y derivación SBAR).
2. **Recolección Real de Datos (Prerrogativa Backend + Frontend):** Cada decisión, omisión crítica, error de dosis, secuencia prematura y tiempo de reacción se persiste automáticamente en el **Backend centralizado en TrueNAS SCALE (`192.168.3.4`)** — nunca queda encerrado solo en el navegador local.
3. **Inteligencia Docente Inmediata al Terminar la Clase:** Apenas los estudiantes cierran la práctica, el docente accede a su **Panel en Tiempo Real** y visualiza:
   - Quién completó la práctica, puntaje (%) y **Nota Oficial UPMS (1 a 5)**.
   - **Mapa de brechas del curso** (ej.: *"68% omitió adrenalina IM como primera línea"* o *"tiempo promedio de control hemorrágico: 2m 15s"*).
   - Alerta temprana de estudiantes por debajo del umbral institucional del **60%** para tutoría dirigida.
   - Evidencia cuantitativa exportable (Actas PDF + métricas de cohorte) para auditoría académica y acreditación **ANEAES**.
4. **Refuerzo Personalizado del Estudiante (Web / Móvil):** El estudiante inicia sesión desde su casa o celular y el sistema le arma automáticamente su ruta de refuerzo (teoría puntual + **Flashcards FSRS** priorizadas sobre los errores reales cometidos en cabina).

---

## 2. Prerrogativa Arquitectónica: Backend + Frontend Desacoplados

- **Frontend (React + Vite + TypeScript + Tailwind):** Dos modos sobre la misma base de código:
  - **Modo Cabina Kiosco** (pantalla completa inmersiva, Push-to-Talk para auricular USB, ingreso por cédula, auto-reseteo entre alumnos).
  - **Modo Portal Web / Docente** (repaso personalizado FSRS, casos, teoría y **Tablero Docente en Vivo**).
- **Backend Centralizado (Node.js / API REST + PostgreSQL o SQLite en TrueNAS SCALE):**
  - Persistencia real de usuarios/estudiantes (por cédula/sección), sesiones de simulación, telemetría de decisiones, Actas INACSL/PEARLS y mazo FSRS sincronizado.
  - Proxy seguro hacia **Gemini API** (diálogo clínico en personaje + voz humana Gemini TTS), manteniendo las credenciales exclusivamente en el servidor (`.env`) y con carga mínima sobre el hardware verificado de TrueNAS (`i5-3470S` / `15 GiB RAM` / `1.7 TB` libres).

---

## 3. Reglas de Foco (Qué SÍ y Qué NO Hacer)

### SÍ hacemos (Diferenciadores Reales)
- **Flujo clínico completo inspirado en Body Interact™:** las herramientas clínicas (*Diálogos, Examen Físico + Auscultación, Monitor, Pruebas ECG/Labs/Rx, Intervenciones, Llamar/SBAR*), con el **reconocimiento clínico como competencia central evaluada** (ver Decisión D1).
- **Escenas audiovisuales realistas con identidad UPMS:** fotogramas y clips cortos (Google Flow / Veo) protagonizados por voluntarios y **médicos docentes reales de la UPMS**, combinados con **IA conversacional real + voz humana de estudio**.
- **Datos accionables en tiempo real para el docente** al cierre exacto de cada clase.
- **Malla Curricular de Medicina UPMS usada internamente** (`data/`) como columna vertebral para organizar cátedras, unidades y rúbricas.

### NO hacemos (Para No Desviarnos)
- **NO** invertir meses en construir un motor gráfico 3D AAA tipo videojuego (los muñecos geométricos restan realismo y el 3D AAA bloquea la entrega).
- **NO** exponer tablas administrativas (créditos, HTTA, horas docentes ANEAES) dentro de la interfaz de simulación del estudiante.
- **NO** instalar modelos LLM pesados (Ollama) en CPU sobre el TrueNAS `192.168.3.4`; toda la IA conversacional liviana corre vía proxy seguro a Gemini Cloud.
- **NO** depender de `localStorage` como almacenamiento definitivo: la fuente de verdad de sesiones, notas y refuerzo es el **Backend en TrueNAS**.
- **NO** construir un módulo de medicación con dosis/vía/farmacodinamia. La cátedra piloto (`MED303`, 3º semestre) no evalúa prescripción: entrena **reconocimiento, comunicación y conducta segura**. La farmacología corresponde a `MED605`/`MED606` (5º–6º semestre) y no es parte de este alcance.

---

## 4. Decisiones de Diseño Registradas

- **D1 — El reconocimiento es la competencia central (2026-12-10).** El simulador se define como **entrenador de reconocimiento clínico**, no como simulador de tratamiento: el alumno interroga al paciente, identifica hallazgos, los jerarquiza y decide la conducta. En primeros auxilios la conducta correcta con frecuencia es *no medicar* (asegurar escena, activar el SEME, trasladar).
  - Consecuencia: **se descarta el módulo de Medicación**; toda mención a dosis/vía queda como contenido teórico y de flashcards de la cátedra, nunca como herramienta del simulador.
  - Se prioriza: **rúbrica de anamnesis** (cobertura de preguntas críticas, distractores, tiempo), **marcado de hallazgos** (reconocimiento explícito) y **conducta/activación del SEME**.
  - Requisito derivado (solo si en el futuro se habilita IA — ver D2): la respuesta del paciente debe estar **anclada al guion clínico**, sin inventar hallazgos, porque el puntaje se apoya en lo que el paciente dice.

- **D2 — Banco curado como camino único de diálogo en la primera implementación (2026-12-10).** El alumno **no habla**: elige preguntas del banco curado con clic y escucha respuestas pregrabadas. No hay IA, ni voz sintetizada, ni reconocimiento de voz en la primera versión.
  - Razón clínica y operativa: UPMS está en zona de frontera (español / portugués / guaraní). La pronunciación heterogénea hace que el reconocimiento de voz falle y que una transcripción errónea contamine la evaluación. El banco curado garantiza que **lo que el paciente dice es exactamente lo que el guion define**.
  - Consecuencias técnicas: la app funciona **sin internet y sin clave de API**; el servidor de sala sirve frontend + API en un solo proceso (`npm run box`); la IA queda apagada por defecto (`AI_ENABLED=false`) y es una capa opcional futura.
  - Lo que no se pierde: el reconocimiento se sigue evaluando, porque la rúbrica mide **qué preguntas del banco eligió, en qué orden y cuáles omitió**, no cómo las pronunció.
