@echo off
REM Abre o site e o painel /admin no computador, para testar antes de publicar.
REM Precisa do Python e do Node.js instalados. Feche as janelas pretas para parar.
cd /d "%~dp0"
start "Site (feche para parar)" cmd /k python -m http.server 8000
start "Painel (feche para parar)" cmd /k npx --yes decap-server
timeout /t 4 /nobreak >nul
start "" "http://localhost:8000/"
start "" "http://localhost:8000/admin/"
