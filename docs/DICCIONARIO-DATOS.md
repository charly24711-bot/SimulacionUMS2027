# Diccionario de datos — exportación para análisis

Los tres cambios de trazabilidad permiten que cada registro diga **qué versión corría** y **a qué estudio pertenece**. Sin eso, los datos no son auditables ni analizables.

## Endpoints

| Endpoint | Devuelve |
|---|---|
| `GET /api/export/recognition.csv` | Informes de reconocimiento (anamnesis + hallazgos) |
| `GET /api/export/sessions.csv` | Actas INACSL/PEARLS de los simuladores |
| `GET /api/export/dictionary?dataset=recognition` | Diccionario de datos en JSON |
| `GET /api/export/dictionary?dataset=sessions` | Diccionario del dataset de actas |
| `GET /api/health` | Incluye `trace`: estudio, versiones y app |

Los CSV salen con **BOM** (se abren bien en Excel) y cabeceras en español.

## Variables de entorno

| Variable | Ejemplo | Qué hace |
|---|---|---|
| `STUDY_ID` | `estudio-2027-01` | Identifica la cohorte. Cambia por estudio. |
| `INSTRUMENT_VERSION` | `1.0.0` | Versión del test/rúbrica/guion. **No cambia durante la recolección.** |
| `MODULE_VERSIONS` | `1:1.0.0,2:1.0.0,3:1.0.0` | Versión de cada módulo clínico. |

## Dataset: reconocimiento

| Columna | Tipo | Descripción |
|---|---|---|
| `estudio` | texto | Identificador de la cohorte |
| `recibido_en` | ISO 8601 | Momento en que el servidor recibió el registro |
| `generado_en` | ISO 8601 | Momento en que la estación generó el informe |
| `id_registro` | texto | Identificador interno |
| `estudiante` | texto | Nombre o código del estudiante |
| `unidad` | número | Unidad MED303 (1–11) |
| `unidad_titulo` | texto | Título de la unidad |
| `paciente` | texto | Paciente virtual del caso |
| `version_modulo` | texto | Versión del módulo usada |
| `version_instrumento` | texto | Versión del instrumento |
| `version_app` | texto | Versión de la aplicación |
| `preguntas_criticas` | número | Preguntas críticas formuladas |
| `preguntas_criticas_total` | número | Total de críticas del caso |
| `cobertura_pct` | número | Cobertura de anamnesis (0–100) |
| `distractores` | número | Preguntas irrelevantes |
| `brechas` | texto | Críticas no formuladas, separadas por `|` |
| `puntaje_anamnesis` | número | Puntaje de anamnesis (0–100) |
| `nivel_anamnesis` | texto | insuficiente / en-desarrollo / logrado / destacado |
| `hallazgos_clave_total` | número | Hallazgos clave del caso |
| `hallazgos_clave_marcados` | número | Hallazgos clave reconocidos |
| `puntaje_hallazgos` | número | Puntaje de reconocimiento (0–100) |
| `falsos_positivos` | texto | Marcados sin respaldo, separados por `|` |

## Dataset: actas

| Columna | Tipo | Descripción |
|---|---|---|
| `estudio` | texto | Identificador de la cohorte |
| `recibido_en` | ISO 8601 | Recepción en el servidor |
| `acta` | texto | Código del acta |
| `generado_en` | ISO 8601 | Fecha del acta |
| `estudiante` | texto | Nombre o código |
| `escenario` | texto | Escenario simulado |
| `catedra` | texto | Código de cátedra |
| `unidades` | texto | Unidades vinculadas |
| `duracion_seg` | número | Duración de la práctica |
| `estado` | texto | Estado final del paciente |
| `puntaje` | número | Puntaje global (0–100) |
| `aprobado` | booleano | Umbral 60 % |
| `nota_upms` | número | Nota 1–5 |
| `acciones_logradas` | texto | Separadas por `|` |
| `acciones_omitidas` | texto | Separadas por `|` |
| `flashcards` | texto | Tarjetas FSRS recomendadas |
| `version_app` | texto | Versión de la aplicación |

## Reglas de uso

1. **Un `STUDY_ID` por cohorte.** No mezclar estudios en el mismo archivo.
2. **La versión del instrumento se congela** antes de la recolección. Si cambia, es otro estudio.
3. **El CSV es la copia de trabajo**; la fuente de verdad sigue siendo `server/data/upms_db.json`.
4. **Los datos de participantes** solo se exportan para análisis si existe consentimiento y protocolo aprobado.
5. **Respaldo:** copiar el CSV y el JSON crudo a `tesis/datos/` con fecha en el nombre (`2027-03-15_reconocimiento.csv`).
