@echo off
title UPMS - Simulacion Clinica 2027 (entorno local)
cd /d "%~dp0"

rem --- 1) Buscar Node.js ---
rem    a) copia portatil incluida en el paquete (..\tools\node)
rem    b) Node instalado en el sistema (PATH o ubicaciones habituales)
set "NODE_EXE="

if exist "%~dp0..\tools\node\node.exe" set "NODE_EXE=%~dp0..\tools\node\node.exe"

if not defined NODE_EXE (
  where node >nul 2>&1
  if not errorlevel 1 set "NODE_EXE=node"
)
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_EXE if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE_EXE=%LocalAppData%\Programs\nodejs\node.exe"

if not defined NODE_EXE (
  echo.
  echo  [UPMS] No se encontro Node.js.
  echo  Instalalo desde https://nodejs.org ^(version 22 LTS^) y volve a intentar.
  echo.
  pause
  exit /b 1
)

rem --- 2) Dependencias ---
if not exist "node_modules\vite\bin\vite.js" (
  echo.
  echo  [UPMS] Faltan las dependencias ^(node_modules^).
  echo  Abri una terminal en esta carpeta y ejecuta:  npm install
  echo.
  pause
  exit /b 1
)

rem --- 3) Arrancar proxy IA + interfaz web con un solo proceso ---
echo  Usando Node: %NODE_EXE%
"%NODE_EXE%" "scripts\dev-local.mjs"

echo.
echo  [UPMS] El entorno se detuvo. Presiona una tecla para cerrar.
pause
