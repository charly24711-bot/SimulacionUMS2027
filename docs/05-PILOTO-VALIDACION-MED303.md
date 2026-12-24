# Piloto de Validación — MED303 · Simulación Clínica UPMS

**Objetivo:** demostrar, con datos, que la estación de simulación mejora el **reconocimiento clínico** del alumno y que el docente puede usarla como herramienta de clase.

**Cátedra:** `MED303 · Primeros Auxilios y Soporte Vital Básico` — 3º semestre, 60 hs (24 teoría / 36 práctica).
**Duración del piloto:** 2 semanas (3 sesiones de 90 minutos).
**Muestra objetivo:** 30–40 alumnos (una sección completa).

---

## 1. Pregunta de investigación

> ¿El entrenamiento con la estación de simulación (banco curado + reconocimiento medido) mejora la capacidad del alumno de **obtener información clínica relevante** y **reconocer hallazgos** frente a un caso de trauma, comparado con la clase tradicional?

No se mide si "les gustó". Se mide si reconocen más y mejor.

## 2. Diseño

**Pre-test → intervención → post-test**, con dos casos distintos para evitar memoria del contenido.

| Momento | Actividad | Duración |
|---|---|---|
| Sesión 1 | Pre-test escrito + inducción a la estación | 45 min |
| Sesión 2 | Práctica en la estación (caso Mateo) | 45 min por alumno |
| Sesión 3 | Post-test + encuesta de usabilidad | 45 min |

**Control del efecto "caso":** el pre-test usa un caso (Lucas) y el post-test otro equivalente (Sofía). Si el alumno mejora en un caso distinto al que practicó, la mejora es de competencia, no de memoria.

**Grupo de comparación (si hay dos secciones):** una sección usa la estación, la otra recibe la misma clase tradicional. El post-test es idéntico. Si solo hay una sección, se compara contra la cohorte histórica del mismo parcial.

## 3. Qué se mide

### 3.1 Resultado principal — Reconocimiento

| Métrica | Cómo se obtiene | Meta |
|---|---|---|
| **Preguntas críticas formuladas** | Sistema: cobertura sobre el total del caso | ≥ 80% |
| **Hallazgos clave reconocidos** | Sistema: marcado (M2) | ≥ 75% |
| **Precisión del marcado** | Sistema: falsos positivos | ≤ 1 por caso |
| **Preguntas irrelevantes** | Sistema: distractores | ↓ 50% vs pre-test |
| **Tiempo a la primera acción correcta** | Sistema: reloj del caso | ≤ 3 min |

### 3.2 Resultado secundario — Desempeño clínico

- Nota del acta (escala UPMS 1–5, umbral 60%).
- Secuencia correcta de `MARCH/XABCDE`.
- Omisiones críticas por caso.

### 3.3 Experiencia

- **SUS** (System Usability Scale, 10 ítems): meta **≥ 70 puntos**.
- 3 preguntas abiertas: qué le costó, qué le sirvió, qué le falta.
- **Docente:** entrevista de 5 preguntas + intención de uso ("¿lo usaría el próximo semestre?" 1–5, meta ≥ 4).

## 4. Instrumentos

### 4.1 Pre/post-test de reconocimiento (12 ítems, 20 min)

Cada ítem es una situación breve; el alumno elige **qué información pediría primero** o **qué hallazgo está presente**. Se corrige con clave única.

| Bloque | Ítems | Qué evalúa |
|---|---|---|
| Seguridad de escena | 2 | Reconoce riesgo antes de actuar |
| Triaje START | 2 | Prioriza rojo/amarillo/verde/negro |
| SAMPLE / OPQRST | 3 | Preguntas clave vs irrelevantes |
| Hallazgos de shock | 3 | Perfusión, FC, llenado capilar |
| Conducta | 2 | Activar SEME / no intervenir / trasladar |

**Ejemplo de ítem:**
> Paciente de 45 años, accidente de moto, lúcido, FR 32, PA 92/60, no puede caminar.
> ¿Cuál es la conducta correcta?
> a) Prioridad verde, puede esperar · b) Prioridad amarilla, diferible · c) **Código rojo, atención inmediata** · d) Crisis de ansiedad

**Puntaje:** 1 punto por ítem correcto. Se informa % y se compara pre vs post con prueba de Wilcoxon (o t pareada).

### 4.2 Encuesta SUS

10 ítems estándar, escala 1–5. Se calcula el puntaje 0–100.

### 4.3 Entrevista docente (5 preguntas)

1. ¿Qué vio que el alumno aprendió y qué no?
2. ¿El informe de reconocimiento le sirve para calificar? ¿Por qué?
3. ¿Qué le faltó para usarlo en clase?
4. ¿Confiaría en la nota del sistema como nota de proceso?
5. ¿Qué tendría que pasar para que lo adopte el próximo semestre?

## 5. Análisis

- **Media y desvío** de cada métrica, pre y post.
- **Tamaño del efecto** (Cohen d o r de Wilcoxon). Se reporta, no solo el p-valor.
- **Correlación** entre hallazgos reconocidos en el sistema y nota del post-test.
- **Por ítem:** qué bloques mejoran y cuáles no (eso guía el próximo desarrollo).
- **Subgrupos:** por sección, por turno.

Con n = 30–40 se detectan efectos grandes (d ≥ 0,8). No se pretende detectar efectos chicos: no es un estudio de publicación, es una validación de producto.

## 6. Criterios de éxito (definidos antes de empezar)

| Criterio | Umbral |
|---|---|
| Mejora en reconocimiento post vs pre | **+20 puntos porcentuales** |
| Cobertura de preguntas críticas en la estación | ≥ 80% |
| SUS | ≥ 70 |
| Alumnos que completan el caso sin ayuda del docente | ≥ 80% |
| Intención de uso del docente | ≥ 4/5 |
| Incidentes técnicos que interrumpen una sesión | 0 |

**Si falla uno de los tres primeros, el piloto se considera no concluyente** y se corrige antes de vender.

## 7. Riesgos y cómo se cubren

| Riesgo | Mitigación |
|---|---|
| Alumnos que ya saben el caso (filtración) | Casos distintos en pre y post; no se publica el guion |
| Efecto "novedad" (les gusta porque es nuevo) | Comparación con sección control; SUS se interpreta con cautela |
| Datos personales de alumnos | Código anónimo por alumno; el acta se guarda con nombre solo para la cátedra |
| Falla técnica en plena sesión | Protocolo de respaldo: el caso se puede dictar en papel; UPS en la estación |
| Sesgo del docente que aplica | El mismo docente en ambos grupos; corrección ciega del post-test |

## 8. Cronograma

| Semana | Actividad | Responsable |
|---|---|---|
| 1 | Preparar instrumentos, validar casos, montar la estación | Desarrollo + cátedra |
| 1 | Reclutamiento y consentimiento informado | Coordinación |
| 2 · Lun | Sesión 1: pre-test + inducción | Docente |
| 2 · Mié | Sesión 2: práctica (grupos de 4, rotación de 45 min) | Docente + técnico |
| 2 · Vie | Sesión 3: post-test + encuesta | Docente |
| 3 | Análisis y devolución a la cátedra | Desarrollo |

## 9. Qué NO se intenta en este piloto

- Comparar contra Body Interact (no hay licencia ni tiempo).
- Medir retención a 30 días (queda para la segunda fase).
- Probar otras cátedras.
- Validar el modelo fisiológico del monitor (se prueba aparte).

## 10. Entregables

1. Base de datos anonimizada (pre/post + métricas del sistema).
2. Informe de 6–8 páginas con tablas y gráficos.
3. Recomendación al decanato: adoptar, ajustar o descartar.
4. Lista priorizada de correcciones para el siguiente ciclo.

---

**Criterio de honestidad:** si los datos no muestran mejora, el informe lo dice. Un piloto que confirma lo que ya creíamos no vale nada.
