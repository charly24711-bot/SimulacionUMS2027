"""Analiza la estructura de una tesis DOCX (formato, capítulos, metodología, referencias)."""
from __future__ import annotations

import re
import sys
from collections import Counter

from docx import Document
from docx.shared import Pt

PATH = sys.argv[1]

doc = Document(PATH)

print("=== PROPIEDADES ===")
cp = doc.core_properties
print("titulo:", cp.title)
print("autor:", cp.author)
print("asunto:", cp.subject)
print("creado:", cp.created)
print("modificado:", cp.modified)
print("revision:", cp.revision)

print("\n=== SECCIONES / PÁGINA ===")
for i, s in enumerate(doc.sections):
    print(f"seccion {i}: {s.page_width.cm:.1f} x {s.page_height.cm:.1f} cm | "
          f"margenes izq {s.left_margin.cm:.1f} der {s.right_margin.cm:.1f} "
          f"sup {s.top_margin.cm:.1f} inf {s.bottom_margin.cm:.1f}")

print("\n=== ESTILOS USADOS ===")
estilos = Counter()
fuentes = Counter()
tamanos = Counter()
for p in doc.paragraphs:
    estilos[p.style.name] += 1
    for r in p.runs:
        if r.font.name:
            fuentes[r.font.name] += 1
        if r.font.size:
            tamanos[r.font.size.pt] += 1
for est, n in estilos.most_common(10):
    print(f"  {est}: {n}")
print("fuentes:", dict(fuentes.most_common(5)))
print("tamanos:", dict(tamanos.most_common(6)))

print("\n=== PORTADA (primeros 25 párrafos no vacíos) ===")
vistos = 0
for p in doc.paragraphs:
    t = p.text.strip()
    if not t:
        continue
    print(f"  [{p.style.name}] {t[:110]}")
    vistos += 1
    if vistos >= 25:
        break

print("\n=== ÍNDICE DE CONTENIDO (campo TOC) ===")
xml = doc.element.xml
print("tiene TOC:", "TOC \\" in xml or "TOC " in xml)

print("\n=== ENCABEZADOS DETECTADOS ===")
capitulos = []
for p in doc.paragraphs:
    t = p.text.strip()
    if not t:
        continue
    estilo = p.style.name.lower()
    es_num = re.match(r"^(CAP[IÍ]TULO|Cap[ií]tulo)\s+[IVXLCDM0-9]+", t)
    es_num2 = re.match(r"^\d+(\.\d+)*\.?\s+[A-ZÁÉÍÓÚÑ]", t)
    if "heading" in estilo or "título" in estilo or "titulo" in estilo or es_num or es_num2:
        capitulos.append((p.style.name, t[:100]))

for est, t in capitulos[:80]:
    print(f"  [{est}] {t}")

print(f"\ntotal encabezados detectados: {len(capitulos)}")

print("\n=== VOLUMEN ===")
palabras = sum(len(p.text.split()) for p in doc.paragraphs)
for tabla in doc.tables:
    for row in tabla.rows:
        for cell in row.cells:
            palabras += len(cell.text.split())
print("párrafos:", len(doc.paragraphs))
print("palabras (aprox.):", palabras)
print("tablas:", len(doc.tables))
print("imágenes:", len(doc.inline_shapes))

print("\n=== TABLAS: primeras filas ===")
for i, tabla in enumerate(doc.tables[:5]):
    print(f"tabla {i}: {len(tabla.rows)}x{len(tabla.columns)} | "
          f"encabezado: {[c.text[:25] for c in tabla.rows[0].cells]}")

print("\n=== REFERENCIAS (desde encabezado de bibliografía) ===")
idx_ref = None
for i, p in enumerate(doc.paragraphs):
    t = p.text.strip().lower()
    if t in ("referencias", "referencias bibliográficas", "bibliografía", "bibliografia") or t.startswith("referencias"):
        idx_ref = i
        break
if idx_ref is None:
    print("  no se encontró encabezado de referencias")
else:
    print("  comienza en el párrafo", idx_ref)
    refs = [p.text.strip() for p in doc.paragraphs[idx_ref + 1:] if p.text.strip()]
    print("  cantidad de entradas:", len(refs))
    for r in refs[:12]:
        print("   -", r[:150])

print("\n=== PATRÓN DE CITAS EN EL TEXTO ===")
texto = "\n".join(p.text for p in doc.paragraphs)
parent = re.findall(r"\(([A-ZÁÉÍÓÚÑ][^()]{2,60}?,\s*\d{4}[a-z]?)\)", texto)
narr = re.findall(r"([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+y\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)\s*\(\d{4}\)", texto)
print("  citas entre paréntesis:", len(parent))
print("  citas narrativas:", len(narr))
print("  ejemplos:", parent[:6])
print("  ejemplos narrativos:", narr[:6])
