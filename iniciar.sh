#!/bin/bash

echo "========================================"
echo "  Party App - Iniciando Servidores"
echo "========================================"
echo ""

cd backend
echo "Instalando dependencias del backend..."
npm install
echo ""

echo "Iniciando backend en puerto 3001..."
npm start &
BACKEND_PID=$!

cd ../frontend
echo "Instalando dependencias del frontend..."
npm install
echo ""

sleep 3
echo "Iniciando frontend en puerto 3000..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "========================================"
echo "  Servidores iniciados correctamente"
echo "========================================"
echo ""
echo "Backend: http://localhost:3001 (PID: $BACKEND_PID)"
echo "Frontend: http://localhost:3000 (PID: $FRONTEND_PID)"
echo ""
echo "Presiona Ctrl+C para detener ambos servidores..."

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "Deteniendo servidores..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "Servidores detenidos."
    exit 0
}

trap cleanup INT TERM

# Esperar indefinidamente
wait
