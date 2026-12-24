@echo off
title UPMS - Desinstalar Inicio Automatico Local
set "TARGET_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\UPMS-Simulacion-2027-Local.vbs"

echo.
if exist "%TARGET_VBS%" (
  del /F /Q "%TARGET_VBS%"
  echo [UPMS] Inicio automatico desinstalado correctamente.
) else (
  echo [UPMS] El inicio automatico no estaba instalado.
)
echo.
pause
