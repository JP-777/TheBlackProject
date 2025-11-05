# 🚀 Guía Rápida de Inicio

## Instalación en 5 Pasos

### 1. Instalar Backend
```bash
cd backend
npm install
npm start
```
El backend estará corriendo en `http://localhost:3001`

### 2. Instalar Frontend
```bash
cd frontend
npm install
npm run dev
```
El frontend estará corriendo en `http://localhost:3000`

### 3. Abrir la App
Abre tu navegador en `http://localhost:3000`

## Para Usar en la Fiesta (Red Local)

### 1. Encuentra tu IP Local

**Windows:**
```bash
ipconfig
```
Busca "IPv4 Address" (ejemplo: 192.168.1.100)

**Mac/Linux:**
```bash
ifconfig
# o
hostname -I
```

### 2. Configura el Frontend

Crea archivo `.env` en la carpeta `frontend`:
```
VITE_API_URL=http://TU_IP_LOCAL:3001
```

Ejemplo:
```
VITE_API_URL=http://192.168.1.100:3001
```

### 3. Reinicia Ambos Servidores

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 4. Comparte el Link

Todos los invitados pueden acceder desde:
```
http://TU_IP_LOCAL:3000
```

Ejemplo: `http://192.168.1.100:3000`

## Comandos Útiles

### Ver estructura de la base de datos
```bash
cd backend
sqlite3 party.db ".schema"
```

### Ver usuarios registrados
```bash
cd backend
sqlite3 party.db "SELECT * FROM usuarios;"
```

### Limpiar base de datos
```bash
cd backend
rm party.db
# Se creará automáticamente al reiniciar el servidor
```

## Troubleshooting

### "Cannot find module"
```bash
# Reinstalar dependencias
cd backend
npm install

cd ../frontend
npm install
```

### Puerto ya en uso
```bash
# Cambiar puerto en backend/server.js (línea const PORT)
# Cambiar puerto en frontend/vite.config.js
```

### No conecta desde celulares
1. Verifica que todos estén en la misma WiFi
2. Desactiva el firewall temporalmente
3. Confirma que usas la IP correcta (no localhost)

## Accesos Rápidos

- **Frontend Local**: http://localhost:3000
- **Backend Local**: http://localhost:3001
- **Panel Admin**: http://localhost:3000/admin
- **API Docs**: Backend expone endpoints REST en `/api/*`

## Primer Uso

1. Abre la app
2. Regístrate con tu nombre
3. Explora el dashboard
4. Ve al panel de admin para crear torneos
5. ¡Empieza a jugar!

## Características Principales

✅ Concurso de fotos con votación
✅ Playlist colaborativa
✅ Sistema de torneos con predicciones
✅ Muro de dedicatorias
✅ Retos express
✅ Ranking en tiempo real
✅ Notificaciones push
✅ Panel de administración

## Soporte

¿Problemas? Revisa el README.md completo para más información detallada.

¡Disfruta tu fiesta! 🎉
