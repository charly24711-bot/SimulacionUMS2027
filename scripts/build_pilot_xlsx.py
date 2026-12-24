"""Planilla de carga y análisis del piloto MED303."""
from __future__ import annotations

from pathlib import Path

import os

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = str(Path(__file__).resolve().parent.parent)
OUT_DIR = os.path.join(ROOT, "docs", "instrumentos")
os.makedirs(OUT_DIR, exist_ok=True)

VERDE = "0D2E1C"
DORADO = "C5A059"
CLARO = "F2F5F3"

borde = Border(bottom=Side(style="thin", color="CCCCCC"))
head_font = Font(name="Calibri", bold=True, color="FFFFFF", size=10)
head_fill = PatternFill("solid", fgColor=VERDE)
sub_font = Font(name="Calibri", bold=True, size=10, color="0D2E1C")
body_font = Font(name="Calibri", size=10)

wb = Workbook()

# ---------------------------------------------------------------- Clave
ws_clave = wb.active
ws_clave.title = "Clave"
ws_clave["A1"] = "Clave de corrección"
ws_clave["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
ws_clave["A2"] = "1 punto por respuesta correcta. Sin penalidad por error."
ws_clave["A2"].font = Font(name="Calibri", italic=True, size=9, color="666666")

ws_clave.append([])
ws_clave.append(["N°", "Bloque", "PRE", "POST"])
for c in ws_clave[4]:
    c.font = head_font
    c.fill = head_fill
    c.alignment = Alignment(horizontal="center")

PRE_KEYS = [1, 2, 2, 0, 2, 1, 1, 1, 1, 1, 1, 1]
POST_KEYS = [1, 1, 2, 0, 2, 1, 1, 1, 1, 1, 1, 2]
BLOQUES = [
    "Seguridad de escena", "Seguridad de escena", "Triaje START", "Triaje START",
    "SAMPLE", "OPQRST", "Hallazgos de shock", "Hallazgos de shock",
    "Hallazgos de shock", "Conducta", "Conducta", "Informe al SEME",
]
for i in range(12):
    ws_clave.append([i + 1, BLOQUES[i], "abcd"[PRE_KEYS[i]], "abcd"[POST_KEYS[i]]])

ws_clave.column_dimensions["A"].width = 6
ws_clave.column_dimensions["B"].width = 26
ws_clave.column_dimensions["C"].width = 10
ws_clave.column_dimensions["D"].width = 10
ws_clave["A14"] = "Cálculo SUS: ítems 2, 4, 6, 8 y 10 son inversos (5 − valor). SUS = ((suma) − 10) × 2,5."
ws_clave["A14"].font = Font(name="Calibri", italic=True, size=9, color="666666")

# ---------------------------------------------------------------- Carga
ws = wb.create_sheet("Carga")
ws["A1"] = "Carga de datos del piloto — MED303"
ws["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
ws["A2"] = "Complete una fila por alumno. Las columnas M y N se calculan solas."
ws["A2"].font = Font(name="Calibri", italic=True, size=9, color="666666")

headers = [
    "Código", "Sección", "Pre /12", "Post /12", "Cobertura anamnesis (%)",
    "Hallazgos clave marcados", "Hallazgos clave total", "Falsos positivos",
    "Distractores", "Tiempo 1ª acción (s)", "Nota acta (1-5)", "SUS (0-100)",
    "Δ Post−Pre", "% acierto post",
]
ws.append([])
ws.append(headers)
for c in ws[4]:
    c.font = head_font
    c.fill = head_fill
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
ws.row_dimensions[4].height = 42

FILAS = 40
for fila in range(5, 5 + FILAS):
    ws.cell(row=fila, column=13).value = f"=IF(COUNT(C{fila}:D{fila})=2,D{fila}-C{fila},\"\")"
    ws.cell(row=fila, column=14).value = f"=IF(C{fila}=\"\",\"\",D{fila}/12)"
    for col in range(1, 15):
        cell = ws.cell(row=fila, column=col)
        cell.font = body_font
        cell.border = borde
        if col in (13, 14):
            cell.fill = PatternFill("solid", fgColor=CLARO)
    ws.cell(row=fila, column=14).number_format = "0%"

anchos = [12, 10, 9, 9, 12, 12, 12, 10, 10, 12, 10, 10, 10, 11]
for i, ancho in enumerate(anchos, start=1):
    ws.column_dimensions[get_column_letter(i)].width = ancho
ws.freeze_panes = "A5"

# ---------------------------------------------------------------- Resumen
rs = wb.create_sheet("Resumen")
rs["A1"] = "Resumen del piloto"
rs["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)

rango_c = f"Carga!C5:C{4 + FILAS}"
rango_d = f"Carga!D5:D{4 + FILAS}"
rango_m = f"Carga!M5:M{4 + FILAS}"
rango_e = f"Carga!E5:E{4 + FILAS}"
rango_f = f"Carga!F5:F{4 + FILAS}"
rango_g = f"Carga!G5:G{4 + FILAS}"
rango_h = f"Carga!H5:H{4 + FILAS}"
rango_i = f"Carga!I5:I{4 + FILAS}"
rango_j = f"Carga!J5:J{4 + FILAS}"
rango_l = f"Carga!L5:L{4 + FILAS}"


def fila(titulo, formula, formato=None, nota=""):
    r = rs.max_row + 1
    rs.cell(row=r, column=1, value=titulo).font = body_font
    cell = rs.cell(row=r, column=2, value=formula)
    cell.font = Font(name="Calibri", bold=True, size=11)
    if formato:
        cell.number_format = formato
    if nota:
        rs.cell(row=r, column=3, value=nota).font = Font(name="Calibri", size=8, color="666666")


rs.append([])
rs.append(["Indicador", "Valor", "Nota"])
for c in rs[3]:
    c.font = head_font
    c.fill = head_fill

fila("Alumnos con datos", f"=COUNT({rango_c})", "0")
fila("Pre-test (media /12)", f"=IFERROR(AVERAGE({rango_c}),\"\")", "0.0")
fila("Post-test (media /12)", f"=IFERROR(AVERAGE({rango_d}),\"\")", "0.0")
fila("Δ medio (puntos)", f"=IFERROR(AVERAGE({rango_m}),\"\")", "0.0")
fila("Mejora en puntos porcentuales", f"=IFERROR(AVERAGE({rango_m})/12*100,\"\")", "0.0",
     "Meta: ≥ 20 pp")
fila("Cobertura de anamnesis (media %)", f"=IFERROR(AVERAGE({rango_e}),\"\")", "0.0",
     "Meta: ≥ 80%")
fila("Hallazgos clave reconocidos (%)", f"=IFERROR(SUM({rango_f})/SUM({rango_g}),\"\")", "0.0%",
     "Meta: ≥ 75%")
fila("Falsos positivos (promedio)", f"=IFERROR(AVERAGE({rango_h}),\"\")", "0.0", "Meta: ≤ 1")
fila("Distractores (promedio)", f"=IFERROR(AVERAGE({rango_i}),\"\")", "0.0", "Bajar 50%")
fila("Tiempo a 1ª acción (s, media)", f"=IFERROR(AVERAGE({rango_j}),\"\")", "0", "Meta: ≤ 180 s")
fila("SUS (media 0-100)", f"=IFERROR(AVERAGE({rango_l}),\"\")", "0", "Meta: ≥ 70")

rs.append([])
r = rs.max_row + 1
rs.cell(row=r, column=1, value="Verificación de criterios").font = sub_font
criterios = [
    ("Mejora ≥ 20 pp", f"=IF(IFERROR(AVERAGE({rango_m})/12*100,0)>=20,\"CUMPLE\",\"NO CUMPLE\")"),
    ("Cobertura ≥ 80%", f"=IF(IFERROR(AVERAGE({rango_e}),0)>=80,\"CUMPLE\",\"NO CUMPLE\")"),
    ("Hallazgos ≥ 75%", f"=IF(IFERROR(SUM({rango_f})/SUM({rango_g}),0)>=0.75,\"CUMPLE\",\"NO CUMPLE\")"),
    ("SUS ≥ 70", f"=IF(IFERROR(AVERAGE({rango_l}),0)>=70,\"CUMPLE\",\"NO CUMPLE\")"),
]
for nombre, formula in criterios:
    r = rs.max_row + 1
    rs.cell(row=r, column=1, value=nombre).font = body_font
    rs.cell(row=r, column=2, value=formula).font = Font(name="Calibri", bold=True, size=10)
    if nombre == criterios[0][0]:
        first_crit = r
    last_crit = r

r = rs.max_row + 2
rs.cell(row=r, column=1, value="Resultado global").font = sub_font
rs.cell(row=r, column=2, value=(
    f"=IF(COUNTIF(B{first_crit}:B{last_crit},\"CUMPLE\")=4,"
    "\"PILOTO CONCLUYENTE: CUMPLE\","
    "\"REVISAR: algún criterio no se cumple\")"
)).font = Font(name="Calibri", bold=True, size=11, color=VERDE)

rs.column_dimensions["A"].width = 42
rs.column_dimensions["B"].width = 34
rs.column_dimensions["C"].width = 22

# ---------------------------------------------------------------- Instrucciones
wi = wb.create_sheet("Instrucciones", 0)
wi["A1"] = "Piloto de validación MED303 — planilla de trabajo"
wi["A1"].font = Font(name="Calibri", bold=True, size=14, color=VERDE)
lineas = [
    ("1.", "Hoja «Clave»: respuestas correctas de cada prueba. Corregir sobre 12."),
    ("2.", "Hoja «Carga»: una fila por alumno. Pegar los valores crudos; no tocar las columnas M y N."),
    ("3.", "Los datos del sistema (cobertura, hallazgos, falsos positivos, distractores, tiempo) salen del informe de reconocimiento y del tablero docente."),
    ("4.", "El SUS va de 0 a 100 según la fórmula de la hoja «Clave»."),
    ("5.", "Hoja «Resumen»: calcula medias, mejora en puntos porcentuales y verifica los criterios de éxito del protocolo."),
    ("6.", "Los alumnos se identifican con código, nunca con nombre y apellido."),
    ("7.", "Criterio de honestidad: si un criterio no se cumple, se informa; no se ajusta el umbral después de ver los datos."),
]
r = 3
for num, texto in lineas:
    wi.cell(row=r, column=1, value=num).font = Font(name="Calibri", bold=True, size=10)
    c = wi.cell(row=r, column=2, value=texto)
    c.font = body_font
    c.alignment = Alignment(wrap_text=True, vertical="top")
    r += 1
wi.column_dimensions["A"].width = 4
wi.column_dimensions["B"].width = 100

out = os.path.join(OUT_DIR, "Planilla-Piloto-MED303.xlsx")
wb.save(out)
print("XLSX:", out)
