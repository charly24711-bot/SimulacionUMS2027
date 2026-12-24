"""Extrae la estructura con contenido y volumen por sección de una tesis DOCX."""
from __future__ import annotations

import re
import sys

from docx import Document

PATH = sys.argv[1]
OUT = sys.argv[2]

doc = Document(PATH)

# Recorre el cuerpo en orden (párrafos y tablas)
from docx.table import Table
from docx.text.paragraph import Paragraph
from docx.oxml.ns import qn


def iter_block_items(parent):
    body = parent.element.body
    for child in body.iterchildren():
        if child.tag == qn("w:p"):
            yield Paragraph(child, parent)
        elif child.tag == qn("w:tbl"):
            yield Table(child, parent)


secciones = []
actual = {"titulo": "PORTADA / PRELIMINARES", "estilo": "", "parrafos": [], "tablas": 0, "palabras": 0}

for block in iter_block_items(doc):
    if isinstance(block, Paragraph):
        texto = block.text.strip()
        if not texto:
            continue
        estilo = block.style.name
        es_heading = estilo.lower().startswith("heading")
        es_caps = re.match(r"^(CAP[IÍ]TULO\s+[IVX]+|INTRODUCCI[ÓO]N|CONCLUSIONES|REFERENCIAS|APENDICES|ANEXOS)", texto, re.I)
        if es_heading or es_caps:
            secciones.append(actual)
            actual = {"titulo": texto, "estilo": estilo, "parrafos": [], "tablas": 0, "palabras": 0}
        else:
            actual["parrafos"].append(texto)
            actual["palabras"] += len(texto.split())
    else:
        actual["tablas"] += 1
        actual["palabras"] += sum(len(c.text.split()) for r in block.rows for c in r.cells)

secciones.append(actual)

with open(OUT, "w", encoding="utf-8") as f:
    for s in secciones:
        if not s["titulo"]:
            continue
        f.write(f"\n### {s['titulo']}  [{s['estilo']}] · {s['palabras']} palabras · {s['tablas']} tablas\n")
        for p in s["parrafos"][:6]:
            f.write(f"  - {p[:300]}\n")
        if len(s["parrafos"]) > 6:
            f.write(f"  ... ({len(s['parrafos'])} párrafos en total)\n")

print("secciones:", len(secciones), "->", OUT)
