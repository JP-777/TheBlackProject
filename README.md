# 🎉 Party App - Sistema de Actividades para Fiestas

Aplicación web en tiempo real para gestionar actividades durante una fiesta, con concursos de fotos, playlist colaborativa, torneos, dedicatorias y retos.

## 📋 Características

- **📸 Concurso de Fotos**: Sube fotos y vota por las mejores cada 30 minutos
- **🎵 Playlist Battle**: Agrega canciones y vota por tus favoritas
- **🏆 Torneos**: Haz predicciones sobre los ganadores y gana puntos
- **💌 Muro de Dedicatorias**: Escribe mensajes para el cumpleañero
- **🎯 Retos Express**: Completa desafíos y gana puntos
- **📊 Ranking en Tiempo Real**: Ve quién lidera la tabla de posiciones
- **🔔 Notificaciones Push**: Recibe alertas de actividades importantes

## 🛠️ Tecnologías

### Backend
- Node.js + Express
- Socket.IO (tiempo real)
- SQLite (base de datos)
- Multer (subida de archivos)

### Frontend
- React + Vite
- Tailwind CSS
- Socket.IO Client
- React Router
- Axios

## 📦 Instalación

### Requisitos Previos
- Node.js 16+ 
- npm

### Backend

1. Navega a la carpeta del backend:
```bash
cd backend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor:
```bash
npm start
```

El backend se ejecutará en `http://localhost:3001`

### Frontend

1. Navega a la carpeta del frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

El frontend se ejecutará en `http://localhost:3000`

## 🌐 Uso en Red Local (Para la Fiesta)

Para que todos los invitados puedan acceder desde sus celulares:

### 1. Encuentra tu IP local

**Windows:**
```bash
ipconfig
```
Busca "IPv4 Address"

**Mac/Linux:**
```bash
ifconfig
```
Busca "inet" (ej: 192.168.1.100)

### 2. Configura el Backend

El backend ya está configurado para escuchar en todas las interfaces (0.0.0.0).

### 3. Configura el Frontend

Crea un archivo `.env` en la carpeta `frontend`:
```
VITE_API_URL=http://TU_IP_LOCAL:3001
```

Por ejemplo:
```
VITE_API_URL=http://192.168.1.100:3001
```

### 4. Inicia Ambos Servidores

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### 5. Comparte el Link

Los invitados pueden acceder desde:
```
http://TU_IP_LOCAL:3000
```

Por ejemplo: `http://192.168.1.100:3000`

## 📱 Uso de la App

### Para Invitados

1. Abrir el link en el navegador del celular
2. Registrarse con nombre y apodo
3. Explorar las actividades disponibles:
   - Subir fotos al concurso
   - Votar por fotos y canciones
   - Hacer predicciones de torneos
   - Escribir dedicatorias
   - Completar retos
   - Ver el ranking en tiempo real

### Para el Administrador

El administrador necesita acceso directo a la base de datos o endpoints especiales para:

- Crear nuevos torneos
- Finalizar torneos e ingresar ganadores
- Verificar retos completados
- Avanzar rondas de fotos
- Marcar canciones como reproducidas

## 🎮 Sistema de Puntos

- 🥇 Ganar torneo: **50 puntos**
- 🥈 Segundo lugar torneo: **30 puntos**
- 📸 Foto ganadora: **20 puntos**
- 🔮 Predicción ganador correcta: **15 puntos**
- 🎯 Reto difícil: **20 puntos**
- 🎯 Reto medio: **10 puntos**
- 🔮 Predicción segundo correcta: **10 puntos**
- 🎯 Reto fácil: **5 puntos**
- 🎊 Participar en actividad: **3 puntos**
- 💌 Escribir dedicatoria: **2 puntos**

## 📊 Estructura de la Base de Datos

La app usa SQLite con las siguientes tablas principales:

- `usuarios`: Información de los invitados
- `fotos`: Fotos subidas al concurso
- `canciones`: Playlist colaborativa
- `torneos`: Información de torneos
- `predicciones`: Predicciones de usuarios
- `dedicatorias`: Mensajes para el cumpleañero
- `retos`: Desafíos disponibles
- `retos_completados`: Retos completados por usuarios

## 🔧 Configuración Avanzada

### Cambiar Puerto del Backend

Edita `backend/server.js`:
```javascript
const PORT = process.env.PORT || 3001;
```

### Cambiar Puerto del Frontend

Edita `frontend/vite.config.js`:
```javascript
server: {
  host: '0.0.0.0',
  port: 3000,
}
```

### Agregar Más Retos

Los retos se insertan automáticamente al iniciar la base de datos. Para agregar más, edita `backend/database.js` en la sección de retos.

## 🐛 Troubleshooting

### Los invitados no pueden conectarse

1. Verifica que todos estén en la misma red WiFi
2. Confirma que el firewall no bloquee los puertos 3000 y 3001
3. Asegúrate de usar la IP correcta (no localhost)

### Las imágenes no se cargan

1. Verifica que la carpeta `backend/uploads` exista
2. Confirma que el backend tenga permisos de escritura

### Socket.IO no conecta

1. Verifica que CORS esté habilitado en el backend
2. Confirma que la URL del API en el frontend sea correcta

## 📝 Notas Importantes

- La base de datos se crea automáticamente al iniciar el backend
- Las imágenes se guardan en `backend/uploads`
- Los datos persisten entre reinicios del servidor
- Se recomienda tener buena conexión WiFi para la experiencia en tiempo real

## 🚀 Mejoras Futuras

- Panel de administración web
- Autenticación con contraseña
- Exportar estadísticas y fotos al final
- Modo oscuro
- Soporte para múltiples fiestas simultáneas
- Integración con Spotify API
- Estadísticas avanzadas por usuario

## 📄 Licencia

Este proyecto es de código abierto para uso personal en fiestas y eventos.

## 👥 Contribuciones

¡Las contribuciones son bienvenidas! Siéntete libre de abrir issues o pull requests.

## 🎊 ¡Disfruta tu Fiesta!

¿Preguntas? ¿Problemas? ¡No dudes en preguntar!
