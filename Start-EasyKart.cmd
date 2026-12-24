@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 and reopen this file.
  pause
  exit /b 1
)
if not exist "client\node_modules\vite\bin\vite.js" goto install
if not exist "client\backend\node_modules\mongoose\package.json" goto install
if not exist "client\backend\node_modules\@huggingface\transformers\package.json" goto install
goto start
:install
echo Installing EasyKart dependencies for the first run...
call npm.cmd ci --include=dev
if errorlevel 1 goto failed
:start
call npm.cmd run local
if errorlevel 1 goto failed
exit /b 0
:failed
echo Could not start EasyKart. See the message above.
pause
exit /b 1
