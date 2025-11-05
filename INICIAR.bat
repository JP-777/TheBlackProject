@echo off
echo ========================================
echo   Party App - Iniciando Servidores
echo ========================================
echo.

cd backend
echo Instalando dependencias del backend...
call npm install
echo.

echo Iniciando backend en puerto 3001...
start "Backend - Party App" cmd /k npm start

cd ../frontend
echo Instalando dependencias del frontend...
call npm install
echo.

timeout /t 3
echo Iniciando frontend en puerto 3000...
start "Frontend - Party App" cmd /k npm run dev

echo.
echo ========================================
echo   Servidores iniciados correctamente
echo ========================================
echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo Presiona cualquier tecla para salir...
pause > nul
