"""Genera los instrumentos del piloto MED303: DOCX (tests + encuestas) y XLSX (planilla)."""
from __future__ import annotations

from pathlib import Path

import os

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor

ROOT = str(Path(__file__).resolve().parent.parent)
OUT_DIR = os.path.join(ROOT, "docs", "instrumentos")
os.makedirs(OUT_DIR, exist_ok=True)

AZUL = RGBColor(0x0D, 0x2E, 0x1C)
GRIS = RGBColor(0x55, 0x5F, 0x58)

# ---------------------------------------------------------------- datos

PRE = [
    ("Seguridad de escena",
     "Llega a una avenida y encuentra a un motociclista caído, con tránsito circulando alrededor. ¿Cuál es su PRIMER paso?",
     ["Correr a moverlo de la calle", "Asegurar la escena y pedir ayuda", "Tomarle la presión arterial",
      "Preguntarle por el seguro del vehículo"], 1),
    ("Seguridad de escena",
     "La escena no es segura para usted ni para la víctima. ¿Qué corresponde hacer?",
     ["Ingresar igual, el tiempo es oro", "Acercarse con cuidado extremo",
      "No ingresar y activar los recursos de emergencia", "Filmar la escena para el reporte"], 2),
    ("Triaje START",
     "Víctima que NO puede caminar, FR 34 rpm, pulso radial presente y llenado capilar de 3 segundos. ¿Prioridad?",
     ["Verde", "Amarilla", "Roja", "Negra"], 2),
    ("Triaje START",
     "Víctima que camina, FR 18 rpm, pulso radial normal, sin sangrado visible. ¿Prioridad?",
     ["Verde", "Amarilla", "Roja", "Negra"], 0),
    ("SAMPLE",
     "Ante un trauma cerrado de alta energía, ¿cuál de estas preguntas aporta información clínica útil?",
     ["La marca y cilindrada de la moto", "Si tenía la habilitación al día",
      "Alergias y medicación habitual", "Cuánto costó el seguro"], 2),
    ("OPQRST",
     "En la evaluación del dolor, la letra R de OPQRST corresponde a:",
     ["¿Cuándo empezó?", "¿Irradia a otro lado?", "¿Cuánto duele del 1 al 10?",
      "¿Qué lo alivia?"], 1),
    ("Hallazgos de shock",
     "PA 88/54, FC 126, piel pálida y fría, llenado capilar de 3 segundos. ¿Qué hallazgo confirma hipoperfusión?",
     ["Presión arterial normal", "Llenado capilar mayor a 2 segundos",
      "Pupilas isocóricas", "Temperatura axilar de 36,5 °C"], 1),
    ("Hallazgos de shock",
     "Tras impacto torácico, el murmullo vesicular está abolido en el hemitórax derecho. ¿Sospecha principal?",
     ["Bronquitis aguda", "Neumotórax o hemotórax", "Crisis asmática", "Neumonía comunitaria"], 1),
    ("Hallazgos de shock",
     "¿Cuál es el signo MÁS precoz de shock hipovolémico compensado?",
     ["Hipotensión marcada", "Taquicardia con piel fría y pálida", "Bradicardia", "Fiebre"], 1),
    ("Conducta",
     "Paciente estable, no puede caminar y se sospecha lesión interna por el mecanismo. ¿Qué conducta corresponde?",
     ["Alta con analgésicos", "Activar el SEME y trasladar", "Esperar a que se recupere solo",
      "Darle agua y observarlo"], 1),
    ("Conducta",
     "Escena con riesgo eléctrico y una víctima inconsciente. ¿Qué hace primero?",
     ["Tocarla para ver si responde", "Cortar la energía y recién después aproximarse",
      "Moverla de inmediato", "Iniciar RCP sin evaluar la escena"], 1),
    ("Informe al SEME",
     "¿Qué información es obligatoria al solicitar traslado?",
     ["El nombre del acompañante", "Mecanismo, estado del paciente y ubicación",
      "La marca del vehículo", "La hora en que llegó un familiar"], 1),
]

POST = [
    ("Seguridad de escena",
     "Encuentra a una persona tendida en la vía pública, de noche, con vehículos circulando. ¿Cuál es su PRIMER paso?",
     ["Acercarse solo y levantarla", "Señalizar y asegurar la escena antes de aproximarse",
      "Revisarle las pupilas de inmediato", "Buscar testigos"], 1),
    ("Seguridad de escena",
     "Hay un cable caído sobre la víctima. ¿Qué corresponde?",
     ["Tocarla con guantes", "Pedir que se aleje y cortar la energía antes de actuar",
      "Moverla arrastrándola", "Iniciar compresiones"], 1),
    ("Triaje START",
     "Víctima que no camina, FR 32 rpm, pulso radial filiforme, llenado capilar de 4 segundos. ¿Prioridad?",
     ["Verde", "Amarilla", "Roja", "Negra"], 2),
    ("Triaje START",
     "Víctima que camina y habla, FR 16 rpm, sin sangrado. ¿Prioridad?",
     ["Verde", "Amarilla", "Roja", "Negra"], 0),
    ("SAMPLE",
     "¿Cuál de estas preguntas es un DISTRACTOR en la atención inicial de un trauma?",
     ["¿Tiene alergias?", "¿Toma algún medicamento?", "¿Qué línea de colectivo la trajo?",
      "¿A qué hora comió por última vez?"], 2),
    ("OPQRST",
     "En la evaluación del dolor, la letra T de OPQRST corresponde a:",
     ["¿Dónde está el dolor?", "¿Cuánto tiempo lleva así?",
      "¿Qué lo empeora?", "¿Cómo describiría el dolor?"], 1),
    ("Hallazgos de shock",
     "FC 118, PA 96/62, piel pálida, llenado capilar de 3 segundos. ¿Qué hallazgo es más significativo?",
     ["Frecuencia cardíaca de 118", "Llenado capilar mayor a 2 segundos",
      "Presión sistólica de 96", "Pupilas reactivas"], 1),
    ("Hallazgos de shock",
     "Tras caída, el paciente tiene dolor abdominal y defensa muscular. ¿Qué estudio prioriza?",
     ["Radiografía de cráneo", "Ecografía FAST abdominal",
      "Electrocardiograma", "Glucemia capilar"], 1),
    ("Hallazgos de shock",
     "El índice de shock se calcula como:",
     ["PA sistólica dividida por FC", "FC dividida por PA sistólica",
      "FR multiplicada por 2", "PAM menos FC"], 1),
    ("Conducta",
     "Víctima con sangrado activo en muslo que no cede con presión directa. ¿Qué hace?",
     ["Esperar que coagule", "Colocar torniquete y registrar la hora",
      "Lavar la herida", "Elevar la pierna únicamente"], 1),
    ("Conducta",
     "Paciente con trauma de alta energía, estable, sin déficit neurológico. ¿Qué corresponde?",
     ["Alta domiciliaria", "Traslado a centro con capacidad quirúrgica",
      "Observación en el lugar por 6 horas", "Indicar solo analgesia"], 1),
    ("Informe al SEME",
     "Al llamar al servicio de emergencias, ¿qué información NO es prioritaria?",
     ["La ubicación exacta", "El estado de conciencia del paciente",
      "El número de cédula del familiar", "Los recursos necesarios"], 2),
]

SUS = [
    "Creo que me gustaría usar este sistema con frecuencia.",
    "Encontré el sistema innecesariamente complejo.",
    "Pensé que el sistema era fácil de usar.",
    "Creo que necesitaría apoyo técnico para poder usar este sistema.",
    "Encontré las distintas funciones del sistema bien integradas.",
    "Pensé que había demasiada inconsistencia en el sistema.",
    "Supongo que la mayoría de las personas aprendería a usar este sistema muy rápido.",
    "Encontré el sistema muy difícil de usar.",
    "Me sentí muy seguro usando el sistema.",
    "Necesité aprender muchas cosas antes de poder usar el sistema.",
]

PREGUNTAS_DOCENTE = [
    "¿Qué vio que el alumno aprendió y qué no?",
    "¿El informe de reconocimiento le sirve para calificar? ¿Por qué?",
    "¿Qué le faltó para usarlo en clase?",
    "¿Confiaría en la nota del sistema como nota de proceso?",
    "¿Qué tendría que pasar para que lo adopte el próximo semestre?",
]

# ---------------------------------------------------------------- estilos


def setup(doc: Document):
    for section in doc.sections:
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin = Cm(2.2)
        section.right_margin = Cm(2.2)
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10)
    style.paragraph_format.space_after = Pt(4)
    for name in ("Heading 1", "Heading 2"):
        st = doc.styles[name]
        st.font.name = "Calibri"
        st.font.color.rgb = AZUL


def titulo(doc, texto, sub=None):
    doc.add_heading(texto, level=1)
    if sub:
        p = doc.add_paragraph(sub)
        p.runs[0].italic = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = GRIS


def cabecera_alumno(doc):
    t = doc.add_table(rows=1, cols=3)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (label, ancho) in enumerate([("Código del alumno: ____________", 7),
                                       ("Sección: ________", 5),
                                       ("Fecha: ___/___/______", 5)]):
        cell = t.rows[0].cells[i]
        cell.width = Cm(ancho)
        cell.text = ""
        run = cell.paragraphs[0].add_run(label)
        run.font.size = Pt(9.5)
    doc.add_paragraph()


def items(doc, banco, titulo_bloque):
    titulo(doc, titulo_bloque, "Marque una sola opción por pregunta. No hay penalidad por responder.")
    for i, (bloque, enunciado, opciones, _correcta) in enumerate(banco, start=1):
        p = doc.add_paragraph()
        r = p.add_run(f"{i}. ")
        r.bold = True
        p.add_run(enunciado)
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.keep_with_next = True
        meta = doc.add_paragraph()
        mr = meta.add_run(f"[{bloque}]")
        mr.font.size = Pt(8)
        mr.font.color.rgb = GRIS
        meta.paragraph_format.space_after = Pt(2)
        meta.paragraph_format.keep_with_next = True
        for letra, opcion in zip("abcd", opciones):
            op = doc.add_paragraph()
            op.paragraph_format.left_indent = Cm(0.8)
            op.paragraph_format.space_after = Pt(0)
            op.paragraph_format.keep_with_next = letra != "d"
            rr = op.add_run(f"{letra}) ")
            rr.bold = True
            op.add_run(opcion)


def clave(doc, banco, titulo_bloque):
    doc.add_heading(titulo_bloque, level=2)
    t = doc.add_table(rows=1, cols=3)
    t.style = "Table Grid"
    hdr = t.rows[0].cells
    for cell, texto in zip(hdr, ["N°", "Qué evalúa", "Respuesta correcta"]):
        cell.text = ""
        run = cell.paragraphs[0].add_run(texto)
        run.bold = True
        run.font.size = Pt(9)
    for i, (bloque, _enunciado, opciones, correcta) in enumerate(banco, start=1):
        fila = t.add_row().cells
        fila[0].text = str(i)
        fila[1].text = bloque
        letra = "abcd"[correcta]
        fila[2].text = f"{letra}) {opciones[correcta]}"
        for c in fila:
            for p in c.paragraphs:
                for r in p.runs:
                    r.font.size = Pt(9)
    for col, ancho in zip(t.columns, [Cm(1.4), Cm(5.2), Cm(9.5)]):
        for cell in col.cells:
            cell.width = ancho


# ---------------------------------------------------------------- documento

doc = Document()
setup(doc)

doc.add_heading("Instrumentos del Piloto de Validación", level=0)
p = doc.add_paragraph("MED303 · Primeros Auxilios y Soporte Vital Básico — Universidad Privada María Serrana")
p.runs[0].font.size = Pt(11)
p.runs[0].font.color.rgb = GRIS
p = doc.add_paragraph("Pre-test · Post-test · Clave de corrección · Encuesta SUS · Entrevista docente")
p.runs[0].italic = True

doc.add_paragraph()
doc.add_heading("Instrucciones generales", level=1)
for linea in [
    "Este cuadernillo contiene dos pruebas equivalentes: una antes de la práctica (caso Lucas) y una después (caso Sofía).",
    "Cada prueba tiene 12 preguntas de opción múltiple y dura 20 minutos como máximo.",
    "El alumno se identifica con un CÓDIGO, no con su nombre: los datos se analizan de forma anonimizada.",
    "La corrección es ciega: quien corrige no sabe si el cuadernillo es pre o post.",
    "Las dos pruebas miden lo mismo con casos distintos, para detectar competencia y no memoria.",
]:
    doc.add_paragraph(linea, style="List Bullet")

# --- PRE
doc.add_page_break()
titulo(doc, "Prueba 1 — PRE (Caso Lucas)",
       "Motociclista de 30 años, choque a 70 km/h con eyección frontal. Duración: 20 minutos.")
cabecera_alumno(doc)
items(doc, PRE, "Preguntas")

# --- POST
doc.add_page_break()
titulo(doc, "Prueba 2 — POST (Caso Sofía)",
       "Mujer de 28 años, trauma en vía pública con escena inicialmente insegura. Duración: 20 minutos.")
cabecera_alumno(doc)
items(doc, POST, "Preguntas")

# --- CLAVE
doc.add_page_break()
titulo(doc, "Clave de corrección",
       "Uso exclusivo del docente. 1 punto por respuesta correcta; sin penalidad por error.")
clave(doc, PRE, "PRE — Caso Lucas")
doc.add_paragraph()
clave(doc, POST, "POST — Caso Sofía")
doc.add_paragraph("Puntaje directo sobre 12. Se informa el porcentaje de acierto.")

# --- SUS
doc.add_page_break()
titulo(doc, "Encuesta de usabilidad (SUS)",
       "Después de usar la estación. Marque 1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.")
cabecera_alumno(doc)

tabla = doc.add_table(rows=1, cols=7)
tabla.style = "Table Grid"
encabezados = ["N°", "Afirmación", "1", "2", "3", "4", "5"]
for cell, texto in zip(tabla.rows[0].cells, encabezados):
    cell.text = ""
    run = cell.paragraphs[0].add_run(texto)
    run.bold = True
    run.font.size = Pt(9)
for i, afirmacion in enumerate(SUS, start=1):
    fila = tabla.add_row().cells
    fila[0].text = str(i)
    fila[1].text = afirmacion
    if i in (2, 4, 6, 8, 10):
        # ítems inversos: se aclara en la clave de cálculo
        for run in fila[1].paragraphs[0].runs:
            run.font.size = Pt(9)
    for j in range(2, 7):
        fila[j].text = "☐"
        fila[j].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    for c in fila:
        for p in c.paragraphs:
            for r in p.runs:
                r.font.size = Pt(9)

doc.add_paragraph()
nota = doc.add_paragraph()
nr = nota.add_run(
    "Cálculo: los ítems 2, 4, 6, 8 y 10 son inversos (se restan de 5). "
    "Puntaje SUS = ((suma de los 10 ítems) − 10) × 2,5. Rango 0–100. Umbral del piloto: 70."
)
nr.font.size = Pt(9)
nr.italic = True

# --- ENTREVISTA
doc.add_page_break()
titulo(doc, "Entrevista docente",
       "Aplicar al docente después de la sesión. Registrar respuestas textuales breves.")

tabla = doc.add_table(rows=1, cols=2)
tabla.style = "Table Grid"
tabla.rows[0].cells[0].text = "Pregunta"
tabla.rows[0].cells[1].text = "Respuesta"
for i, pregunta in enumerate(PREGUNTAS_DOCENTE, start=1):
    fila = tabla.add_row().cells
    fila[0].text = f"{i}. {pregunta}"
    fila[1].text = ""
    fila[1].paragraphs[0].add_run("\n\n")

doc.add_paragraph()
p = doc.add_paragraph()
r = p.add_run("Intención de uso: ¿lo usaría el próximo semestre?  ")
r.bold = True
p.add_run("1 ☐   2 ☐   3 ☐   4 ☐   5 ☐")
p = doc.add_paragraph()
r = p.add_run("¿Con qué frecuencia?  ")
r.bold = True
p.add_run("☐ Una vez por unidad   ☐ Una vez por mes   ☐ Solo en evaluación final")

doc.add_paragraph()
p = doc.add_paragraph()
r = p.add_run("Observaciones del observador técnico: ")
r.bold = True
p.add_run("______________________________________________________________")
for _ in range(3):
    doc.add_paragraph("_______________________________________________________________________")

# --- HOJA DE REGISTRO
doc.add_page_break()
titulo(doc, "Hoja de registro de la sesión",
       "Completar al cierre de cada sesión. Una fila por alumno.")
tabla = doc.add_table(rows=1, cols=8)
tabla.style = "Table Grid"
for cell, texto in zip(tabla.rows[0].cells,
                       ["Código", "Pre /12", "Post /12", "Cobertura %",
                        "Hallazgos clave", "Falsos positivos", "Tiempo 1ª acción", "SUS"]):
    cell.text = ""
    run = cell.paragraphs[0].add_run(texto)
    run.bold = True
    run.font.size = Pt(8)
for _ in range(18):
    fila = tabla.add_row().cells
    for c in fila:
        c.text = ""

out_docx = os.path.join(OUT_DIR, "Instrumentos-Piloto-MED303.docx")
doc.save(out_docx)
print("DOCX:", out_docx)
