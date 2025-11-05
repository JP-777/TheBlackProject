# 🎉 Party App - Documentación Completa

## 📦 Contenido del Proyecto

El proyecto contiene una aplicación web completa con backend y frontend para gestionar actividades en una fiesta.

### Estructura de Carpetas

```
party-app/
├── backend/              # Servidor Node.js
│   ├── server.js        # Servidor principal con Express y Socket.IO
│   ├── database.js      # Configuración e inicialización de SQLite
│   └── package.json     # Dependencias del backend
│
├── frontend/            # Aplicación React
│   ├── src/
│   │   ├── components/  # Componentes de React
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Fotos.jsx
│   │   │   ├── Playlist.jsx
│   │   │   ├── Torneos.jsx
│   │   │   ├── Dedicatorias.jsx
│   │   │   ├── Retos.jsx
│   │   │   ├── Ranking.jsx
│   │   │   └── Admin.jsx
│   │   ├── App.jsx         # Componente principal y rutas
│   │   ├── AuthContext.jsx # Contexto de autenticación
│   │   ├── useSocket.js    # Hook de Socket.IO
│   │   └── config.js       # Configuración de API
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── README.md            # Documentación completa
├── INICIO-RAPIDO.md     # Guía rápida de inicio
├── INICIAR.bat         # Script de inicio para Windows
└── iniciar.sh          # Script de inicio para Mac/Linux

```

## 🚀 Inicio Rápido

### Opción 1: Scripts Automáticos

**Windows:**
Doble clic en `INICIAR.bat`

**Mac/Linux:**
```bash
./iniciar.sh
```

### Opción 2: Manual

```bash
# Terminal 1 - Backend
cd backend
npm install
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## 🌟 Funcionalidades Implementadas

### 1. 📸 Concurso de Fotos
- Subir fotos con descripción
- Votar por fotos (1 voto por ronda)
- Rondas de 30 minutos
- Ganador automático por votos
- Premio: 20 puntos

### 2. 🎵 Playlist Battle
- Agregar canciones con artista
- Votar canciones (1 voto por canción)
- Ordenamiento automático por votos
- Marcar canciones como reproducidas
- Vista en tiempo real

### 3. 🏆 Torneos y Predicciones
- Crear torneos personalizados
- Hacer predicciones de ganador/segundo
- Puntos por predicciones correctas
- Ganador: 50pts, Segundo: 30pts
- Predicción ganador: 15pts, segundo: 10pts

### 4. 💌 Muro de Dedicatorias
- Escribir mensajes por categoría
- Categorías: Recuerdo, Admiración, Anécdota
- Premio: 2 puntos por dedicatoria
- Vista en tiempo real

### 5. 🎯 Retos Express
- 10 retos predefinidos
- Tomar reto aleatorio
- Subir evidencia (foto/video)
- Verificación por admin
- Puntos según dificultad (5/10/20pts)

### 6. 📊 Ranking
- Tabla de posiciones en tiempo real
- Podio destacado (Top 3)
- Actualización automática
- Tu posición destacada

### 7. ⚙️ Panel de Administración
- Crear nuevos torneos
- Finalizar torneos
- Ingresar ganadores
- Verificar retos completados
- Marcar canciones reproducidas

## 🔔 Sistema de Notificaciones

La app incluye notificaciones en tiempo real para:
- Nueva ronda de fotos
- Foto ganadora
- Torneo finalizado
- Reto completado
- Nueva canción agregada
- Actualizaciones de ranking

## 🎮 Sistema de Puntos Completo

| Actividad | Puntos |
|-----------|--------|
| 🥇 Ganar torneo | 50 |
| 🥈 Segundo lugar torneo | 30 |
| 📸 Foto ganadora | 20 |
| 🎯 Reto difícil completado | 20 |
| 🔮 Predicción ganador correcta | 15 |
| 🎯 Reto medio completado | 10 |
| 🔮 Predicción segundo correcta | 10 |
| 🎯 Reto fácil completado | 5 |
| 🎊 Participar en actividad | 3 |
| 💌 Escribir dedicatoria | 2 |

## 🗄️ Base de Datos SQLite

### Tablas Principales

1. **usuarios**: Información de invitados
   - id, nombre, nickname, puntos_totales, equipo

2. **fotos**: Concurso de fotos
   - id, usuario_id, url_imagen, descripcion, votos, ronda, ganadora

3. **votos_fotos**: Control de votación fotos
   - id, foto_id, usuario_id, timestamp

4. **canciones**: Playlist colaborativa
   - id, usuario_id, nombre_cancion, artista, votos, reproducida

5. **votos_canciones**: Control de votación canciones
   - id, cancion_id, usuario_id

6. **torneos**: Información de torneos
   - id, nombre, tipo, estado, ganador_id, segundo_id

7. **partidas**: Partidas de torneos
   - id, torneo_id, jugador1_id, jugador2_id, ganador_id, ronda

8. **predicciones**: Predicciones de usuarios
   - id, torneo_id, usuario_id, prediccion_ganador_id, prediccion_segundo_id, puntos_ganados

9. **dedicatorias**: Mensajes para el cumpleañero
   - id, usuario_id, texto, categoria, timestamp

10. **retos**: Desafíos disponibles
    - id, titulo, descripcion, dificultad, puntos, activo

11. **retos_completados**: Retos completados
    - id, reto_id, usuario_id, evidencia_url, verificado

## 🔧 API Endpoints

### Usuarios
- `POST /api/usuarios/register` - Registrar usuario
- `GET /api/usuarios` - Obtener todos los usuarios
- `GET /api/usuarios/:id` - Obtener usuario específico
- `GET /api/ranking` - Obtener top 10

### Fotos
- `POST /api/fotos/upload` - Subir foto
- `GET /api/fotos/ronda/:ronda` - Obtener fotos de una ronda
- `POST /api/fotos/:id/votar` - Votar por foto
- `GET /api/fotos/config/ronda-actual` - Obtener ronda actual

### Canciones
- `POST /api/canciones` - Agregar canción
- `GET /api/canciones` - Obtener canciones
- `POST /api/canciones/:id/votar` - Votar canción
- `POST /api/canciones/:id/marcar-reproducida` - Marcar como reproducida

### Torneos
- `POST /api/torneos` - Crear torneo
- `GET /api/torneos` - Obtener todos los torneos
- `GET /api/torneos/:id` - Obtener torneo específico
- `POST /api/torneos/:id/finalizar` - Finalizar torneo

### Predicciones
- `POST /api/predicciones` - Hacer predicción
- `GET /api/predicciones/torneo/:torneo_id` - Predicciones de un torneo
- `GET /api/predicciones/usuario/:usuario_id` - Predicciones de un usuario

### Dedicatorias
- `POST /api/dedicatorias` - Publicar dedicatoria
- `GET /api/dedicatorias` - Obtener todas las dedicatorias

### Retos
- `GET /api/retos` - Obtener todos los retos
- `GET /api/retos/random` - Obtener reto aleatorio
- `POST /api/retos/completar` - Completar reto
- `POST /api/retos/verificar/:id` - Verificar reto (admin)
- `GET /api/retos/completados` - Obtener retos completados

## 🔌 Socket.IO Events

### Eventos Emitidos por el Servidor

- `nueva_foto` - Nueva foto subida
- `voto_foto` - Voto registrado en foto
- `nueva_cancion` - Nueva canción agregada
- `voto_cancion` - Voto registrado en canción
- `cancion_reproducida` - Canción marcada como reproducida
- `nuevo_torneo` - Nuevo torneo creado
- `torneo_finalizado` - Torneo finalizado
- `nueva_dedicatoria` - Nueva dedicatoria publicada
- `reto_completado` - Reto completado
- `reto_verificado` - Reto verificado
- `notificacion` - Notificación general

## 🌐 Configuración para Red Local

### Paso 1: Obtener IP Local

**Windows:**
```cmd
ipconfig
```

**Mac:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Linux:**
```bash
hostname -I
```

### Paso 2: Crear `.env` en Frontend

Crear archivo `frontend/.env`:
```
VITE_API_URL=http://192.168.1.100:3001
```
(Reemplazar con tu IP)

### Paso 3: Iniciar Servidores

```bash
cd backend && npm start
cd frontend && npm run dev
```

### Paso 4: Compartir Link

Los invitados acceden desde:
```
http://192.168.1.100:3000
```

## 📱 Compatibilidad

- ✅ Chrome (Desktop y Mobile)
- ✅ Firefox (Desktop y Mobile)
- ✅ Safari (Desktop y Mobile)
- ✅ Edge
- ✅ Responsive Design (adapta a cualquier pantalla)

## 🛡️ Consideraciones de Seguridad

⚠️ **Nota Importante**: Esta aplicación está diseñada para uso en redes locales privadas (fiestas, eventos). No está diseñada para exposición a internet sin las siguientes mejoras:

- Autenticación con contraseña
- Rate limiting
- Validación de archivos
- HTTPS
- Sanitización de inputs
- Control de acceso basado en roles

## 🐛 Solución de Problemas Comunes

### Error: "Cannot find module"
```bash
cd backend && npm install
cd frontend && npm install
```

### Puerto ya en uso
Cambiar puerto en:
- `backend/server.js` (línea `const PORT`)
- `frontend/vite.config.js` (sección `server`)

### No conecta desde celulares
1. Verifica WiFi (misma red)
2. Verifica IP correcta
3. Desactiva firewall temporalmente
4. Confirma que usas `http://` no `https://`

### Imágenes no cargan
```bash
cd backend
mkdir uploads
chmod 777 uploads
```

### Socket.IO no conecta
Verifica que `VITE_API_URL` en `.env` sea correcto

## 🚀 Mejoras Futuras Sugeridas

- [ ] Autenticación con contraseña
- [ ] Modo offline (PWA)
- [ ] Exportar datos al final
- [ ] Integración con Spotify
- [ ] Chat en tiempo real
- [ ] Videollamada integrada
- [ ] Estadísticas avanzadas
- [ ] Temas personalizables
- [ ] Múltiples fiestas simultáneas
- [ ] Backup automático

## 📞 Soporte

Para preguntas o problemas:
1. Revisa este documento
2. Revisa README.md
3. Revisa INICIO-RAPIDO.md
4. Verifica la consola del navegador (F12)
5. Verifica logs del servidor

## 📄 Licencia

Proyecto de código abierto para uso personal.

---

**¡Disfruta tu fiesta! 🎊🎉**
