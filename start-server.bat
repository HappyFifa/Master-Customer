@echo off
echo ========================================
echo   TMS Backend Server
echo ========================================
echo.
echo Building application...
call npm run build
echo.
echo Starting server...
echo Server URL: http://localhost:3000
echo API Docs: http://localhost:3000/docs
echo.
echo Press Ctrl+C to stop the server
echo.
node dist/src/main.js
pause
