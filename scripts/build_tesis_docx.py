"""Genera el documento de presentación de tesis (DOCX) desde TESIS.md.

Cada sección del Markdown lleva un bloque:
    <!-- meta
    estado: borrador | pendiente | en revisión | validado
    fuente: ...
    actualizado: ...
    responsable: ...
    -->
El generador produce: portada, ficha del documento, tabla de control
(estado por sección), cuerpo completo, registro de cambios y guía de estados.
"""
from __future__ import annotations

from pathlib import Path

import io
import os
import re
from datetime import date

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = str(Path(__file__).resolve().parent.parent)
SRC = os.path.join(ROOT, "tesis", "TESIS.md")
OUT = os.path.join(ROOT, "tesis", "output", "Tesis-Doctoral-Documento.docx")

VERDE = RGBColor(0x0D, 0x2E, 0x1C)
GRIS = RGBColor(0x55, 0x5F, 0x58)

COLORES = {
    "pendiente": "D9D9D9",
    "borrador": "FFE699",
    "en revisión": "BDD7EE",
    "validado": "C6E0B4",
}

with io.open(SRC, encoding="utf-8") as f:
    lineas = f.read().split("\n")

# ---------------------------------------------------------------- parseo

meta_doc: dict[str, str] = {}
secciones: list[dict] = []
actual = {"titulo": "Portada", "nivel": 0, "meta": {}, "bloques": []}
i = 0
while i < len(lineas):
    linea = lineas[i].rstrip()
    if not linea.strip() or linea.strip() == "---":
        i += 1
        continue

    if linea.startswith("# "):
        secciones.append(actual)
        actual = {"titulo": linea[2:].strip(), "nivel": 1, "meta": {}, "bloques": []}
        i += 1
        continue

    if linea.startswith("## "):
        secciones.append(actual)
        actual = {"titulo": linea[3:].strip(), "nivel": 2, "meta": {}, "bloques": []}
        i += 1
        continue

    if linea.startswith("<!--"):
        bloque = []
        while i < len(lineas) and "-->" not in lineas[i]:
            bloque.append(lineas[i])
            i += 1
        bloque.append(lineas[i] if i < len(lineas) else "")
        i += 1
        texto = "\n".join(bloque)
        texto = texto.replace("<!--", "").replace("-->", "")
        datos = {}
        for l in texto.split("\n"):
            if ":" in l:
                k, v = l.split(":", 1)
                datos[k.strip().lower()] = v.strip()
        if actual["nivel"] == 0:
            meta_doc.update(datos)
        else:
            actual["meta"] = datos
        continue

    if linea.strip().startswith("|"):
        filas = []
        while i < len(lineas) and lineas[i].strip().startswith("|"):
            filas.append(lineas[i].strip())
            i += 1
        actual["bloques"].append(("tabla", filas))
        continue

    if linea.strip().startswith("- "):
        items = []
        while i < len(lineas) and lineas[i].strip().startswith("- "):
            items.append(lineas[i].strip()[2:])
            i += 1
        actual["bloques"].append(("bullets", items))
        continue

    if linea.strip().startswith(">"):
        actual["bloques"].append(("cita", linea.strip()[1:].strip()))
        i += 1
        continue

    parrafo = [linea.strip()]
    i += 1
    while i < len(lineas) and lineas[i].strip() and not re.match(
        r"^(#|<!--|\||- |>|---)", lineas[i].strip()
    ):
        parrafo.append(lineas[i].strip())
        i += 1
    actual["bloques"].append(("parrafo", " ".join(parrafo)))

secciones.append(actual)
# descarta la sección "Portada" vacía inicial
secciones = [s for s in secciones if s["titulo"] != "Portada" or s["bloques"]]

con_secciones = [s for s in secciones if s["meta"]]
total = len(con_secciones)
cuenta = {}
for s in con_secciones:
    estado = s["meta"].get("estado", "pendiente").lower()
    cuenta[estado] = cuenta.get(estado, 0) + 1
completitud = round(100 * (cuenta.get("validado", 0) + 0.5 * cuenta.get("borrador", 0)) / total) if total else 0

# ---------------------------------------------------------------- documento

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.top_margin = sec.bottom_margin = sec.left_margin = sec.right_margin = Cm(2.5)

st = doc.styles["Normal"]
st.font.name = "Times New Roman"
st.font.size = Pt(12)
st.paragraph_format.space_after = Pt(6)
st.paragraph_format.line_spacing = 1.5
for n in ("Heading 1", "Heading 2", "Heading 3"):
    s = doc.styles[n]
    s.font.name = "Times New Roman"
    s.font.color.rgb = VERDE


def celda_sombra(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), color)
    tcPr.append(shd)


def tabla(headers, widths, rows, fuentes=9, sombra_col=None, sombra_map=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for cell, texto, w in zip(t.rows[0].cells, headers, widths):
        cell.width = Cm(w)
        cell.text = ""
        r = cell.paragraphs[0].add_run(texto)
        r.bold = True
        r.font.size = Pt(fuentes)
        r.font.name = "Times New Roman"
    for row in rows:
        cells = t.add_row().cells
        for j, (cell, valor, w) in enumerate(zip(cells, row, widths)):
            cell.width = Cm(w)
            cell.text = ""
            r = cell.paragraphs[0].add_run(str(valor))
            r.font.size = Pt(fuentes)
            r.font.name = "Times New Roman"
            if sombra_col is not None and j == sombra_col and sombra_map:
                color = sombra_map.get(str(valor).lower())
                if color:
                    celda_sombra(cell, color)
    return t


# --- portada
for _ in range(3):
    doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run(meta_doc.get("institucion", "Universidad Privada María Serrana"))
r.bold = True
r.font.size = Pt(14)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.add_run("Dirección de Postgrado").font.size = Pt(12)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.add_run(meta_doc.get("programa", "Doctorado")).font.size = Pt(12)

for _ in range(3):
    doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Bucle de simulación y retroalimentación docente en la formación de competencias clínicas")
r.bold = True
r.font.size = Pt(16)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.add_run("Documento de presentación de tesis").font.size = Pt(13)

for _ in range(4):
    doc.add_paragraph()
for texto in [
    f"Autor: {meta_doc.get('autor', '')}",
    f"Tutor: {meta_doc.get('tutor', '(a designar)')}",
    f"Versión del documento: {meta_doc.get('version', '0.1')}",
    f"Fecha: {meta_doc.get('fecha', '')}",
    "Ciudad del Este — Paraguay",
]:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run(texto).font.size = Pt(12)

# --- ficha del documento
doc.add_page_break()
doc.add_heading("Ficha del documento", level=1)
doc.add_paragraph(
    "Este documento se genera automáticamente desde el archivo maestro (TESIS.md). "
    "Cada sección registra su estado, su fuente y la fecha de actualización."
)
tabla(
    ["Indicador", "Valor"],
    [6, 10],
    [
        ("Versión", meta_doc.get("version", "0.1")),
        ("Fecha de generación", date.today().isoformat()),
        ("Secciones registradas", total),
        ("Pendientes", cuenta.get("pendiente", 0)),
        ("En borrador", cuenta.get("borrador", 0)),
        ("En revisión", cuenta.get("en revisión", 0)),
        ("Validadas", cuenta.get("validado", 0)),
        ("Completitud estimada", f"{completitud} %"),
    ],
)

# --- tabla de control
doc.add_page_break()
doc.add_heading("Tabla de control del documento", level=1)
doc.add_paragraph(
    "Estado por sección. Las celdas sombreadas indican el estado: gris = pendiente, "
    "amarillo = borrador, azul = en revisión, verde = validado."
)
filas = []
for n, s in enumerate(con_secciones, start=1):
    m = s["meta"]
    filas.append((
        n,
        s["titulo"],
        m.get("estado", "pendiente"),
        m.get("fuente", "—"),
        m.get("actualizado", "—"),
    ))
tabla(["N°", "Sección", "Estado", "Fuente", "Actualizado"], [1.2, 7.0, 2.4, 5.4, 2.5],
      filas, fuentes=8.5, sombra_col=2, sombra_map=COLORES)

# --- cuerpo
for s in secciones:
    if not s["bloques"]:
        continue
    doc.add_page_break()
    nivel = 1 if s["nivel"] == 1 else 2
    doc.add_heading(s["titulo"], level=nivel)
    m = s["meta"]
    if m:
        p = doc.add_paragraph()
        r = p.add_run(
            f"Estado: {m.get('estado', 'pendiente')}  ·  Fuente: {m.get('fuente', '—')}  ·  "
            f"Actualizado: {m.get('actualizado', '—')}  ·  Responsable: {m.get('responsable', '—')}"
        )
        r.italic = True
        r.font.size = Pt(8.5)
        r.font.color.rgb = GRIS

    for tipo, valor in s["bloques"]:
        if tipo == "parrafo":
            p = doc.add_paragraph(valor)
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        elif tipo == "cita":
            p = doc.add_paragraph()
            r = p.add_run(valor)
            r.italic = True
            p.paragraph_format.left_indent = Cm(1)
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        elif tipo == "bullets":
            for item in valor:
                doc.add_paragraph(item, style="List Bullet")
        elif tipo == "tabla":
            filas_md = [f for f in valor if not re.match(r"^\|[\s\-:|]+\|$", f)]
            parsed = [[c.strip() for c in f.strip("|").split("|")] for f in filas_md]
            if not parsed:
                continue
            ncols = len(parsed[0])
            ancho = 16.0 / ncols
            tabla(parsed[0], [ancho] * ncols, parsed[1:], fuentes=9)

# --- registro de cambios
doc.add_page_break()
doc.add_heading("Registro de cambios", level=1)
tabla(
    ["Versión", "Fecha", "Cambio", "Responsable"],
    [2, 3, 9, 3],
    [
        ("0.1", "2026-12-10", "Creación del documento maestro: estructura completa, secciones con ficha de control", "CAR"),
        ("", "", "", ""),
        ("", "", "", ""),
    ],
)

# --- guía de estados
doc.add_heading("Guía de estados", level=1)
tabla(
    ["Estado", "Significado", "Quién lo cambia"],
    [3, 9, 5],
    [
        ("Pendiente", "La sección existe pero no tiene contenido", "—"),
        ("Borrador", "Tiene contenido, no revisado", "Autor"),
        ("En revisión", "Contenido enviado a tutor o experto", "Autor"),
        ("Validado", "Revisado y aprobado; no se modifica sin registro", "Tutor/experto"),
    ],
    fuentes=9,
    sombra_col=0,
    sombra_map=COLORES,
)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
doc.save(OUT)
print("DOCX:", OUT)
print(f"secciones: {total} | completitud: {completitud}% | {cuenta}")
