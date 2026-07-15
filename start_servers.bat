@echo off
setlocal
echo ====================================================
echo  AxiomCheck AI - Full Stack Launcher
echo ====================================================
echo.

set "ROOT_DIR=%~dp0"
set "PYTHON_EXE="

if exist "%ROOT_DIR%.venv\Scripts\python.exe" (
	set "PYTHON_EXE=%ROOT_DIR%.venv\Scripts\python.exe"
) else (
	set "PYTHON_EXE=python"
)

echo [1/2] Starting Unified Backend (Port 8000)...
start cmd /k "title AxiomCheck Backend (Port 8000) && cd /d %ROOT_DIR% && "%PYTHON_EXE%" -m uvicorn backend.main:app --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend React UI...
start cmd /k "title AxiomCheck Frontend && cd /d %ROOT_DIR%frontend && npm run dev"

echo.
echo ====================================================
echo  Both servers launched!
echo  - Backend API : http://localhost:8000
echo  - Frontend UI : http://localhost:5173 (or 5174)
echo  - API Docs    : http://localhost:8000/docs
echo.
echo  Make sure Ollama is running in the background.
echo  Run: ollama serve
echo ====================================================
echo.
pause
