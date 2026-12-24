@echo off
title UPMS - Instalar Inicio Automatico Local
cd /d "%~dp0"

set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "TARGET_VBS=%STARTUP_DIR%\UPMS-Simulacion-2027-Local.vbs"

echo.
echo [UPMS] Instalando arranque automatico en la carpeta Inicio de Windows...
copy /Y "%~dp0iniciar-local-oculto.vbs" "%TARGET_VBS%" >nul

if errorlevel 1 (
  echo [UPMS] Error al copiar el lanzador a "%STARTUP_DIR%".
  pause
  exit /b 1
)

echo [UPMS] Arrancando servidor local en segundo plano (5173 + 5174)...
start "" wscript.exe "%TARGET_VBS%"

echo [UPMS] Esperando a que levante http://localhost:5173 ...
timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo [UPMS] Listo. http://localhost:5173 ya esta activo y arrancara solo cada vez que prendas la PC.
pause
