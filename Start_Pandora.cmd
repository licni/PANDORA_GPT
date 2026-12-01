@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import http.server" >nul 2>nul
  if not errorlevel 1 (
    py -3 tools\launch_local.py
    goto finish
  )
)
where python >nul 2>nul
if not errorlevel 1 (
  python tools\launch_local.py
  goto finish
)
echo Python 3 is needed to start the local PANDORA web preview.
:finish
if errorlevel 1 pause
