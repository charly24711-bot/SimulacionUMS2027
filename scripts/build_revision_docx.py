"""Genera el paquete de revisión y aprobación de los módulos U1–U3 (DOCX)."""
from __future__ import annotations

from pathlib import Path

import io
import json
import os

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor

ROOT = str(Path(__file__).resolve().parent.parent)
DATA = os.path.join(ROOT, "docs", "instrumentos", "revision-modulos.json")
OUT = os.path.join(ROOT, "docs", "instrumentos", "Revision-Modulos-U1-U3.docx")

VERDE = RGBColor(0x0D, 0x2E, 0x1C)
GRIS = RGBColor(0x55, 0x5F, 0x58)
ROJO = RGBColor(0xB0, 0x2A, 0x2A)

with io.open(DATA, encoding="utf-8") as f:
    modulos = json.load(f)

doc = Document()

# --- página horizontal
section = doc.sections[0]
section.orientation = WD_ORIENT.LANDSCAPE
section.page_width, section.page_height = section.page_height, section.page_width
section.top_margin = Cm(1.6)
section.bottom_margin = Cm(1.6)
section.left_margin = Cm(1.5)
section.right_margin = Cm(1.5)

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(9.5)
for name in ("Heading 1", "Heading 2", "Heading 3"):
    st = doc.styles[name]
    st.font.name = "Calibri"
    st.font.color.rgb = VERDE


def tabla(headers, widths, rows, font=8.5):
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
        for cell, valor, w in zip(cells, row, widths):
            cell.width = Cm(w)
            cell.text = ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(str(valor))
            run.font.size = Pt(font)
    return t


def ficha(modulo):
    doc.add_heading(f"Módulo {modulo['unitNumber']:02d} — {modulo['unitTitle']}", level=1)
    v = modulo["standard"]
    estado = "CUMPLE EL ESTÁNDAR" if v["ok"] else "NO CUMPLE"
    p = doc.add_paragraph()
    r = p.add_run(f"{estado} · completitud {v['score']}% · "
                  f"{v['counts']['questions']} preguntas "
                  f"({v['counts']['critical']} críticas / {v['counts']['secondary']} secundarias / "
                  f"{v['counts']['distractors']} distractores) · "
                  f"{v['counts']['findings']} hallazgos ({v['counts']['keyFindings']} clave) · "
                  f"{v['counts']['studies']} estudios · {v['counts']['differentials']} diagnósticos")
    r.font.size = Pt(8.5)
    r.font.color.rgb = VERDE if v["ok"] else ROJO

    filas = [
        ("Paciente", f"{modulo['patientName']} · {modulo['age']} años · {modulo['sex']}"),
        ("Escenario", modulo["setting"]),
        ("Motivo", modulo["chiefComplaint"]),
        ("Signos iniciales", f"FC {modulo['vitals']['fc']} · FR {modulo['vitals']['fr']} · "
                             f"SpO₂ {modulo['vitals']['spo2']}% · PA {modulo['vitals']['pa']}"),
        ("Apertura", modulo["initialSpeech"]),
    ]
    t = doc.add_table(rows=0, cols=2)
    t.style = "Table Grid"
    for etiqueta, valor in filas:
        cells = t.add_row().cells
        cells[0].width = Cm(4)
        cells[1].width = Cm(22.5)
        cells[0].text = ""
        cells[1].text = ""
        r1 = cells[0].paragraphs[0].add_run(etiqueta)
        r1.bold = True
        r1.font.size = Pt(8.5)
        r2 = cells[1].paragraphs[0].add_run(valor)
        r2.font.size = Pt(8.5)


def seccion_preguntas(modulo):
    doc.add_heading("Guion de anamnesis", level=2)
    filas = []
    for i, q in enumerate(modulo["questions"], start=1):
        filas.append((i, q["category"], q["label"], q["patientReply"], q["clue"]))
    tabla(["N°", "Tipo", "Pregunta", "Respuesta del paciente", "Perla clínica"],
          [1.1, 2.0, 7.2, 9.4, 6.8], filas)


def seccion_hallazgos(modulo):
    doc.add_heading("Hallazgos marcables", level=2)
    filas = [(h["label"], "Sí" if h["isKey"] else "—",
              ", ".join(h["triggers"]), h["clue"]) for h in modulo["findings"]]
    tabla(["Hallazgo", "Clave", "Se revela con", "Por qué importa"],
          [8.6, 1.6, 4.4, 12.1], filas)


def seccion_estudios(modulo):
    doc.add_heading("Estudios diagnósticos", level=2)
    filas = [(s["label"], s["tag"], s["result"]) for s in modulo["studies"]]
    tabla(["Estudio", "Área", "Resultado"], [6.0, 2.2, 17.7], filas)


def seccion_dx(modulo):
    doc.add_heading("Diagnósticos diferenciales", level=2)
    filas = [(d["label"], "✔" if d["correct"] else "", d["feedback"]) for d in modulo["differentials"]]
    tabla(["Diagnóstico", "Correcto", "Retroalimentación"], [9.5, 1.8, 14.6], filas)


def aprobacion():
    doc.add_paragraph()
    p = doc.add_paragraph()
    r = p.add_run("Dictamen del módulo")
    r.bold = True
    r.font.size = Pt(10)
    p = doc.add_paragraph()
    p.add_run("☐  Aprobado        ☐  Aprobado con observaciones        ☐  Rechazado")
    p = doc.add_paragraph()
    p.add_run("Observaciones: ")
    for _ in range(2):
        doc.add_paragraph("_" * 150)
    p = doc.add_paragraph()
    p.add_run("Revisor: ____________________________     Cargo: ____________________     "
              "Fecha: ____/____/______     Firma: ________________")


# --- portada
doc.add_heading("Revisión y aprobación de módulos clínicos", level=0)
p = doc.add_paragraph("MED303 · Primeros Auxilios y Soporte Vital Básico — Universidad Privada María Serrana")
p.runs[0].font.size = Pt(11)
p.runs[0].font.color.rgb = GRIS
p = doc.add_paragraph("Tres módulos completos, listos para validación académica antes de continuar con el resto de las unidades.")
p.runs[0].italic = True

doc.add_paragraph()
doc.add_heading("Qué se revisa en cada módulo", level=2)
for linea in [
    "Coherencia clínica: que la respuesta del paciente y la perla correspondan a la guía citada.",
    "Guion de anamnesis: 10 preguntas con 5 críticas, 2 secundarias y 3 distractores intencionales.",
    "Hallazgos: lo que el alumno debe reconocer y de qué pregunta se desprende.",
    "Estudios y diagnósticos: resultados verosímiles y un único diagnóstico correcto.",
    "Lenguaje: que el paciente hable como paciente, no como libro de medicina.",
]:
    doc.add_paragraph(linea, style="List Bullet")

doc.add_paragraph()
doc.add_heading("Resumen", level=2)
tabla(["Módulo", "Paciente", "Preguntas", "Hallazgos (clave)", "Estudios", "Dx", "Estándar"],
      [9.0, 4.0, 2.5, 4.2, 2.3, 1.5, 3.0],
      [(f"{m['unitNumber']:02d} · {m['unitTitle']}",
        m["patientName"],
        m["standard"]["counts"]["questions"],
        f"{m['standard']['counts']['findings']} ({m['standard']['counts']['keyFindings']})",
        m["standard"]["counts"]["studies"],
        m["standard"]["counts"]["differentials"],
        f"{m['standard']['score']}%") for m in modulos])

# --- módulos
for m in modulos:
    doc.add_page_break()
    ficha(m)
    seccion_preguntas(m)
    doc.add_paragraph()
    seccion_hallazgos(m)
    doc.add_paragraph()
    seccion_estudios(m)
    doc.add_paragraph()
    seccion_dx(m)
    aprobacion()

# --- cierre
doc.add_page_break()
doc.add_heading("Acta de aprobación de los tres módulos", level=1)
doc.add_paragraph(
    "Los módulos listados se revisaron contra el guion clínico, la bibliografía citada y el estándar de "
    "módulo del proyecto (10 preguntas · 5 críticas · 6 hallazgos · 4 estudios · 3 diagnósticos)."
)
doc.add_paragraph()
tabla(["Módulo", "Aprobado", "Con observaciones", "Rechazado"],
      [14.0, 4.0, 6.0, 4.0],
      [(f"{m['unitNumber']:02d} · {m['unitTitle']}", "☐", "☐", "☐") for m in modulos])
doc.add_paragraph()
doc.add_paragraph("Una vez aprobados, se continúa con las unidades 04 a 11 bajo el mismo estándar.")
doc.add_paragraph()
p = doc.add_paragraph()
p.add_run("Coordinación Académica: ______________________     Fecha: ____/____/______     "
          "Sello: ______________________")

doc.save(OUT)
print("DOCX:", OUT)
