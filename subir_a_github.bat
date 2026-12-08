@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title Subir VIZKA a GitHub
echo.
echo  === Subir VIZKA a GitHub ===
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo  No tienes Git instalado. Descargalo de https://git-scm.com/download/win
  echo  instalalo con las opciones por defecto y vuelve a abrir este archivo.
  pause
  exit /b 1
)

if not exist ".git" (
  git init -b main >nul
  echo  Repositorio creado en esta carpeta.
)

rem Coloca el archivo que publica los juegos en GitHub Pages.
if exist "_publicar.yml" (
  if not exist ".github\workflows" mkdir ".github\workflows"
  move /y "_publicar.yml" ".github\workflows\publicar.yml" >nul
)

git config user.name >nul 2>nul || git config user.name "Daniel Segado Vizcaino"
git config user.email >nul 2>nul || git config user.email "dsegadovizcaino-crypto@users.noreply.github.com"

git add -A

rem Comprobacion de seguridad: nada de PDF, zips ni node_modules.
git ls-files | findstr /i /r "\.pdf$ \.zip$ node_modules/" >nul
if not errorlevel 1 (
  echo  ATENCION: se iban a subir PDF, zips o node_modules. No se sube nada.
  git ls-files | findstr /i /r "\.pdf$ \.zip$ node_modules/"
  pause
  exit /b 1
)

for /f %%n in ('git ls-files ^| find /c /v ""') do echo  Archivos preparados: %%n
echo.

git diff --cached --quiet
if errorlevel 1 (
  git commit -q -m "VIZKA: cartuchos 01-03 y publicacion en GitHub Pages" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_01DebY8QEhXrmJowmXxHWVY1"
  echo  Cambios guardados.
) else (
  echo  No hay cambios nuevos que guardar.
)

git remote get-url origin >nul 2>nul || git remote add origin https://github.com/dsegadovizcaino-crypto/vizka.git

echo.
echo  Subiendo a GitHub... si se abre una ventana para iniciar sesion, entra con tu cuenta de GitHub.
git push -u origin main
if errorlevel 1 (
  echo.
  echo  No se ha podido subir. Hazle una captura a esta ventana y mandasela a Claude.
) else (
  echo.
  echo  LISTO. Tus juegos estan en https://github.com/dsegadovizcaino-crypto/vizka
)
echo.
pause
