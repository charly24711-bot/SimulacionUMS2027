"""Hoja de revisión clínica por módulo — para que el doctor anote ítem por ítem."""
from __future__ import annotations

from pathlib import Path

import io
import json
import os

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = str(Path(__file__).resolve().parent.parent)
DATA = os.path.join(ROOT, "docs", "instrumentos", "revision-modulos.json")
OUT = os.path.join(ROOT, "docs", "instrumentos", "Hoja-Revision-Modulos.docx")

VERDE = RGBColor(0x0D, 0x2E, 0x1C)
GRIS = RGBColor(0x55, 0x5F, 0x58)

with io.open(DATA, encoding="utf-8") as f:
    modulos = json.load(f)

doc = Document()
sec = doc.sections[0]
sec.orientation = WD_ORIENT.LANDSCAPE
sec.page_width, sec.page_height = sec.page_height, sec.page_width
sec.top_margin = Cm(1.4)
sec.bottom_margin = Cm(1.4)
sec.left_margin = Cm(1.3)
sec.right_margin = Cm(1.3)

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(9)
for name in ("Heading 1", "Heading 2"):
    st = doc.styles[name]
    st.font.name = "Calibri"
    st.font.color.rgb = VERDE


def set_row_height(row, cm=1.0):
    tr = row._tr
    trPr = tr.get_or_add_trPr()
    trHeight = OxmlElement("w:trHeight")
    trHeight.set(qn("w:val"), str(int(cm * 567)))
    trHeight.set(qn("w:hRule"), "atLeast")
    trPr.append(trHeight)
    cantSplit = OxmlElement("w:cantSplit")
    trPr.append(cantSplit)


def tabla(headers, widths, rows, font=8, alto=1.0):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for cell, texto, w in zip(t.rows[0].cells, headers, widths):
        cell.width = Cm(w)
        cell.text = ""
        run = cell.paragraphs[0].add_run(texto)
        run.bold = True
        run.font.size = Pt(font)
        cell.paragraphs[0].paragraph_format.space_after = Pt(0)
    for row in rows:
        cells = t.add_row().cells
        set_row_height(t.rows[-1], alto)
        for cell, valor, w in zip(cells, row, widths):
            cell.width = Cm(w)
            cell.text = ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(str(valor))
            run.font.size = Pt(font)
    return t


def faltantes():
    doc.add_paragraph()
    p = doc.add_paragraph()
    r = p.add_run("Faltantes: ¿qué pregunta o hallazgo le falta a este caso para ser correcto?")
    r.bold = True
    r.font.size = Pt(9.5)
    for _ in range(4):
        doc.add_paragraph("_" * 118)


def dictamen():
    doc.add_paragraph()
    p = doc.add_paragraph()
    r = p.add_run("Dictamen del módulo")
    r.bold = True
    r.font.size = Pt(10)
    p = doc.add_paragraph()
    p.add_run("☐  Aprobado          ☐  Aprobado con observaciones          ☐  Rechazado")
    p = doc.add_paragraph()
    p.add_run("Observación general: ")
    doc.add_paragraph("_" * 118)
    doc.add_paragraph("_" * 118)
    p = doc.add_paragraph()
    p.add_run("Dr./Dra.: ____________________________     Especialidad: ____________________")
    p = doc.add_paragraph()
    p.add_run("Matrícula: __________________     Fecha: ____/____/______     Firma: ____________________")


# ---------------- portada
doc.add_heading("Hoja de revisión clínica — módulos MED303", level=0)
p = doc.add_paragraph("Universidad Privada María Serrana · Carrera de Medicina · Proyecto de simulación clínica")
p.runs[0].font.size = Pt(10)
p.runs[0].font.color.rgb = GRIS

doc.add_paragraph()
doc.add_heading("Cómo usar esta hoja", level=2)
for linea in [
    "Cada módulo ocupa una sección. Se lee de arriba hacia abajo y se anota en las dos últimas columnas.",
    "En «Relevancia 1–4» califique qué tan necesario es el ítem para evaluar la competencia:",
    "        1 = irrelevante   ·   2 = poco relevante   ·   3 = relevante   ·   4 = esencial.",
    "Si el ítem hay que corregirlo o quitarlo, escríbalo en «Observación» (por ejemplo: «corregir dosis» o «quitar»).",
    "Si algo falta, no lo escriba en el margen: use la sección «Faltantes» al final de cada módulo.",
    "Al terminar, marque el dictamen y firme. Cada módulo se firma por separado.",
    "Tiempo estimado: 12 minutos por módulo.",
]:
    doc.add_paragraph(linea, style="List Bullet")

p = doc.add_paragraph()
r = p.add_run(
    "Por qué la relevancia importa: con sus calificaciones se calcula el índice de validez de contenido (CVI). "
    "Un ítem calificado 3 o 4 cuenta como válido; el índice del módulo es la proporción de ítems válidos. "
    "Se acepta desde 0,80."
)
r.font.size = Pt(8.5)
r.italic = True
r.font.color.rgb = GRIS

doc.add_paragraph()
doc.add_heading("Qué se le pide validar", level=2)
for linea in [
    "Que el cuadro clínico sea plausible para esa edad y ese mecanismo.",
    "Que el paciente responda como respondería un paciente real (no como un libro).",
    "Que los hallazgos marcados como CLAVE sean los que un médico debe reconocer.",
    "Que los distractores sean razonables y no absurdos.",
    "Que haya un único diagnóstico correcto y defendible.",
    "Que el nivel sea adecuado para 3º semestre de Medicina.",
]:
    doc.add_paragraph(linea, style="List Bullet")

# ---------------- módulos
for m in modulos:
    doc.add_page_break()
    doc.add_heading(f"Módulo {m['unitNumber']:02d} — {m['unitTitle']}", level=1)
    p = doc.add_paragraph()
    r = p.add_run(
        f"Paciente: {m['patientName']} · {m['age']} años · {m['sex']}   |   "
        f"Escenario: {m['setting']}\n"
        f"Motivo: {m['chiefComplaint']}\n"
        f"Signos iniciales: FC {m['vitals']['fc']} · FR {m['vitals']['fr']} · "
        f"SpO₂ {m['vitals']['spo2']}% · PA {m['vitals']['pa']}\n"
        f"Apertura del paciente: «{m['initialSpeech']}»"
    )
    r.font.size = Pt(9)

    doc.add_paragraph()
    doc.add_heading("1 · Guion de anamnesis", level=2)
    filas = []
    for i, q in enumerate(m["questions"], start=1):
        filas.append((i, q["category"], q["label"], q["patientReply"], q["clue"], "", "", ""))
    tabla(["N°", "Tipo", "Pregunta", "Respuesta del paciente", "Perla clínica", "Relevancia 1–4", "Observación"],
          [0.8, 1.4, 4.9, 6.1, 4.6, 1.6, 7.3], filas, font=7.5, alto=1.1)

    doc.add_paragraph()
    doc.add_heading("2 · Hallazgos que el alumno debe reconocer", level=2)
    filas = [(h["label"], "Sí" if h["isKey"] else "—", ", ".join(h["triggers"]), h["clue"], "", "", "")
             for h in m["findings"]]
    tabla(["Hallazgo", "Clave", "Se revela con", "Por qué importa", "Relevancia 1–4", "Observación"],
          [5.8, 1.0, 2.6, 6.8, 1.6, 8.9], filas, font=7.5, alto=1.1)

    doc.add_paragraph()
    doc.add_heading("3 · Estudios diagnósticos", level=2)
    filas = [(s["label"], s["tag"], s["result"], "", "", "") for s in m["studies"]]
    tabla(["Estudio", "Área", "Resultado", "Relevancia 1–4", "Observación"],
          [4.4, 1.6, 9.0, 1.6, 10.1], filas, font=7.5, alto=1.0)

    doc.add_paragraph()
    doc.add_page_break()
    doc.add_heading("4 · Diagnósticos diferenciales", level=2)
    filas = [(d["label"], "✔" if d["correct"] else "", d["feedback"], "", "", "")
             for d in m["differentials"]]
    tabla(["Diagnóstico", "Correcto", "Retroalimentación", "Relevancia 1–4", "Observación"],
          [6.6, 1.2, 8.6, 1.6, 8.7], filas, font=7.5, alto=1.0)

    faltantes()
    dictamen()

# ---------------- acta final
doc.add_page_break()
doc.add_heading("Acta de revisión de los tres módulos", level=1)
doc.add_paragraph(
    "Los módulos 01, 02 y 03 se revisaron contra su guion clínico, sus hallazgos y la bibliografía citada. "
    "El resultado de esta acta habilita a continuar con las unidades 04 a 11 bajo el mismo estándar."
)
doc.add_paragraph()
tabla(["Módulo", "Aprobado", "Con observaciones", "Rechazado", "Observaciones generales"],
      [12.0, 3.0, 4.5, 3.0, 4.2],
      [(f"{m['unitNumber']:02d} · {m['unitTitle']}", "☐", "☐", "☐", "") for m in modulos],
      font=8, alto=1.4)
doc.add_paragraph()
doc.add_paragraph(
    "Aclaración: las observaciones se aplican ítem por ítem (una pregunta, un hallazgo, una perla) y se "
    "registran en una nueva versión del módulo. No implican rehacer el caso completo."
)
doc.add_paragraph()
p = doc.add_paragraph()
p.add_run("Dr./Dra.: ____________________________     Matrícula: __________________")
p = doc.add_paragraph()
p.add_run("Fecha: ____/____/______     Firma: ____________________________")
p = doc.add_paragraph()
p.add_run("Coordinación Académica (visto bueno): ______________________     Sello: ____________")

doc.save(OUT)
print("DOCX:", OUT)
