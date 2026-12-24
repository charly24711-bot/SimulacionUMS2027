"""Planilla de CVI (índice de validez de contenido) para los 3 módulos."""
from __future__ import annotations

from pathlib import Path

import io
import json
import os

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = str(Path(__file__).resolve().parent.parent)
DATA = os.path.join(ROOT, "docs", "instrumentos", "revision-modulos.json")
OUT = os.path.join(ROOT, "docs", "instrumentos", "CVI-Modulos.xlsx")

VERDE = "0D2E1C"
CLARO = "F2F5F3"
borde = Border(bottom=Side(style="thin", color="CCCCCC"))
head_font = Font(name="Calibri", bold=True, color="FFFFFF", size=10)
head_fill = PatternFill("solid", fgColor=VERDE)
body = Font(name="Calibri", size=10)

with io.open(DATA, encoding="utf-8") as f:
    modulos = json.load(f)

wb = Workbook()

# ------------------------------------------------ instrucciones
wi = wb.active
wi.title = "Instrucciones"
wi["A1"] = "Índice de validez de contenido (CVI)"
wi["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
lineas = [
    ("1.", "Esta planilla replica la Hoja de revisión: un renglón por ítem (pregunta, hallazgo, estudio o diagnóstico)."),
    ("2.", "Cada experto califica la relevancia del ítem de 1 a 4 (1 irrelevante, 4 esencial). Cargar en E, F y G."),
    ("3.", "CVI del ítem = proporción de expertos que calificaron 3 o 4."),
    ("4.", "Con 3 expertos, el ítem se considera válido solo si los tres califican 3 o 4 (CVI = 1,00)."),
    ("5.", "S-CVI/Ave = promedio de los CVI de todos los ítems del módulo. Criterio de aceptación: ≥ 0,80."),
    ("6.", "Si un ítem se corrige después de la revisión, se vuelve a calificar ese ítem: no toda la planilla."),
    ("7.", "Las fórmulas se calculan al abrir el archivo en Excel o LibreOffice. Si no se actualizan, presione Ctrl+Shift+F9 (recálculo completo)."),
]
r = 3
for num, texto in lineas:
    wi.cell(row=r, column=1, value=num).font = Font(name="Calibri", bold=True, size=10)
    c = wi.cell(row=r, column=2, value=texto)
    c.font = body
    c.alignment = Alignment(wrap_text=True, vertical="top")
    r += 1
wi.column_dimensions["A"].width = 4
wi.column_dimensions["B"].width = 105

# ------------------------------------------------ CVI
ws = wb.create_sheet("CVI")
ws["A1"] = "CVI por ítem — módulos 01 a 03"
ws["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
ws["A2"] = "Complete las columnas Experto 1, 2 y 3 con valores de 1 a 4."
ws["A2"].font = Font(name="Calibri", italic=True, size=9, color="666666")

headers = ["Módulo", "Sección", "N°", "Ítem", "Experto 1", "Experto 2", "Experto 3",
           "CVI ítem", "¿Válido?"]
ws.append([])
ws.append(headers)
for c in ws[4]:
    c.font = head_font
    c.fill = head_fill
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
ws.row_dimensions[4].height = 30

fila = 5
bloques = [
    ("Preguntas", "questions", lambda q, i: q["label"]),
    ("Hallazgos", "findings", lambda h, i: h["label"]),
    ("Estudios", "studies", lambda s, i: s["label"]),
    ("Diagnósticos", "differentials", lambda d, i: d["label"]),
]

primer_fila_modulo = {}
for m in modulos:
    mod_label = f"{m['unitNumber']:02d} · {m['patientName']}"
    primer_fila_modulo[m["unitNumber"]] = (fila, None)
    for nombre, clave, etiqueta in bloques:
        for i, item in enumerate(m[clave], start=1):
            ws.cell(row=fila, column=1, value=mod_label).font = body
            ws.cell(row=fila, column=2, value=nombre).font = body
            ws.cell(row=fila, column=3, value=i).font = body
            ws.cell(row=fila, column=4, value=etiqueta(item, i)).font = body
            for col in (5, 6, 7):
                cell = ws.cell(row=fila, column=col)
                cell.font = body
                cell.alignment = Alignment(horizontal="center")
                cell.fill = PatternFill("solid", fgColor=CLARO)
            ws.cell(row=fila, column=8).value = (
                f'=IFERROR(COUNTIF(E{fila}:G{fila},">=3")/COUNT(E{fila}:G{fila}),"")'
            )
            ws.cell(row=fila, column=8).number_format = "0.00"
            ws.cell(row=fila, column=9).value = (
                f'=IF(H{fila}="","",IF(H{fila}>=1,"SÍ","NO"))'
            )
            for col in (8, 9):
                ws.cell(row=fila, column=col).font = Font(name="Calibri", bold=True, size=10)
                ws.cell(row=fila, column=col).alignment = Alignment(horizontal="center")
            for col in range(1, 10):
                ws.cell(row=fila, column=col).border = borde
            fila += 1
    primer_fila_modulo[m["unitNumber"]] = (
        primer_fila_modulo[m["unitNumber"]][0], fila - 1
    )

for ancho, col in zip([18, 13, 5, 62, 10, 10, 10, 10, 10], range(1, 10)):
    ws.column_dimensions[get_column_letter(col)].width = ancho
ws.freeze_panes = "A5"

# ------------------------------------------------ Resumen
rs = wb.create_sheet("Resumen")
rs["A1"] = "Resultado por módulo"
rs["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
rs.append([])
rs.append(["Módulo", "Ítems", "S-CVI/Ave", "Ítems válidos", "% válidos", "Dictamen"])
for c in rs[3]:
    c.font = head_font
    c.fill = head_fill
    c.alignment = Alignment(horizontal="center", wrap_text=True)

for m in modulos:
    ini, fin = primer_fila_modulo[m["unitNumber"]]
    r = rs.max_row + 1
    rs.cell(row=r, column=1, value=f"{m['unitNumber']:02d} · {m['unitTitle']}").font = body
    rs.cell(row=r, column=2, value=f"=COUNTA(D{ini}:D{fin})").font = body
    c = rs.cell(row=r, column=3, value=f'=IFERROR(AVERAGE(H{ini}:H{fin}),"")')
    c.number_format = "0.00"
    c.font = Font(name="Calibri", bold=True, size=11)
    rs.cell(row=r, column=4, value=f'=COUNTIF(I{ini}:I{fin},"SÍ")').font = body
    c = rs.cell(row=r, column=5, value=f'=IFERROR(COUNTIF(I{ini}:I{fin},"SÍ")/COUNTA(D{ini}:D{fin}),"")')
    c.number_format = "0%"
    c.font = body
    d = rs.cell(row=r, column=6, value=f'=IF(C{r}="","",IF(C{r}>=0.8,"ACEPTABLE","REVISAR"))')
    d.font = Font(name="Calibri", bold=True, size=10)

rs.append([])
r = rs.max_row + 1
rs.cell(row=r, column=1, value="Criterio: S-CVI/Ave ≥ 0,80. Con 3 expertos, cada ítem requiere calificación 3 o 4 en los tres.")
rs.cell(row=r, column=1).font = Font(name="Calibri", italic=True, size=9, color="666666")

for ancho, col in zip([42, 8, 12, 14, 12, 14], range(1, 7)):
    rs.column_dimensions[get_column_letter(col)].width = ancho

wb.save(OUT)
print("XLSX:", OUT)
print("ítems cargados:", fila - 5)
