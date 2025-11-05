const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'party.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabla de usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      nickname TEXT,
      foto_perfil TEXT,
      puntos_totales INTEGER DEFAULT 0,
      equipo TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de fotos
  db.run(`
    CREATE TABLE IF NOT EXISTS fotos (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      url_imagen TEXT NOT NULL,
      descripcion TEXT,
      votos INTEGER DEFAULT 0,
      ronda INTEGER NOT NULL,
      ganadora INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de votos de fotos
  db.run(`
    CREATE TABLE IF NOT EXISTS votos_fotos (
      id TEXT PRIMARY KEY,
      foto_id TEXT NOT NULL,
      usuario_id TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (foto_id) REFERENCES fotos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      UNIQUE(foto_id, usuario_id)
    )
  `);

  // Tabla de canciones
  db.run(`
    CREATE TABLE IF NOT EXISTS canciones (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      nombre_cancion TEXT NOT NULL,
      artista TEXT,
      votos INTEGER DEFAULT 0,
      reproducida INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de votos de canciones
  db.run(`
    CREATE TABLE IF NOT EXISTS votos_canciones (
      id TEXT PRIMARY KEY,
      cancion_id TEXT NOT NULL,
      usuario_id TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cancion_id) REFERENCES canciones(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      UNIQUE(cancion_id, usuario_id)
    )
  `);

  // Tabla de torneos
  db.run(`
    CREATE TABLE IF NOT EXISTS torneos (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      tipo TEXT NOT NULL,
      estado TEXT DEFAULT 'pendiente',
      ganador_id TEXT,
      segundo_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ganador_id) REFERENCES usuarios(id),
      FOREIGN KEY (segundo_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de partidas
  db.run(`
    CREATE TABLE IF NOT EXISTS partidas (
      id TEXT PRIMARY KEY,
      torneo_id TEXT NOT NULL,
      jugador1_id TEXT NOT NULL,
      jugador2_id TEXT NOT NULL,
      ganador_id TEXT,
      ronda TEXT NOT NULL,
      finalizada INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (torneo_id) REFERENCES torneos(id),
      FOREIGN KEY (jugador1_id) REFERENCES usuarios(id),
      FOREIGN KEY (jugador2_id) REFERENCES usuarios(id),
      FOREIGN KEY (ganador_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de predicciones
  db.run(`
    CREATE TABLE IF NOT EXISTS predicciones (
      id TEXT PRIMARY KEY,
      torneo_id TEXT NOT NULL,
      usuario_id TEXT NOT NULL,
      prediccion_ganador_id TEXT NOT NULL,
      prediccion_segundo_id TEXT,
      puntos_ganados INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (torneo_id) REFERENCES torneos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      FOREIGN KEY (prediccion_ganador_id) REFERENCES usuarios(id),
      FOREIGN KEY (prediccion_segundo_id) REFERENCES usuarios(id),
      UNIQUE(torneo_id, usuario_id)
    )
  `);

  // Tabla de dedicatorias
  db.run(`
    CREATE TABLE IF NOT EXISTS dedicatorias (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      texto TEXT NOT NULL,
      categoria TEXT,
      likes INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de retos
  db.run(`
    CREATE TABLE IF NOT EXISTS retos (
      id TEXT PRIMARY KEY,
      titulo TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      dificultad TEXT NOT NULL,
      puntos INTEGER NOT NULL,
      activo INTEGER DEFAULT 1
    )
  `);

  // Tabla de retos completados
  db.run(`
    CREATE TABLE IF NOT EXISTS retos_completados (
      id TEXT PRIMARY KEY,
      reto_id TEXT NOT NULL,
      usuario_id TEXT NOT NULL,
      evidencia_url TEXT,
      verificado INTEGER DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (reto_id) REFERENCES retos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de configuración
  db.run(`
    CREATE TABLE IF NOT EXISTS configuracion (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Insertar configuración inicial
  db.run(`INSERT OR IGNORE INTO configuracion (key, value) VALUES ('ronda_fotos_actual', '1')`);
  db.run(`INSERT OR IGNORE INTO configuracion (key, value) VALUES ('ronda_fotos_activa', 'true')`);
  
  // Insertar algunos retos de ejemplo
  const retos = [
    { id: '1', titulo: 'Baila 1 minuto', descripcion: 'Baila sin parar durante 1 minuto completo', dificultad: 'facil', puntos: 5 },
    { id: '2', titulo: '20 Lagartijas', descripcion: 'Haz 20 lagartijas seguidas', dificultad: 'medio', puntos: 10 },
    { id: '3', titulo: 'Imita a alguien', descripcion: 'Imita a otro invitado y que adivinen quién es', dificultad: 'facil', puntos: 5 },
    { id: '4', titulo: 'Plancha 30 segundos', descripcion: 'Mantén una plancha por 30 segundos', dificultad: 'medio', puntos: 10 },
    { id: '5', titulo: 'Rapea algo', descripcion: 'Improvisa un rap de al menos 30 segundos', dificultad: 'dificil', puntos: 20 },
    { id: '6', titulo: 'Cuenta un chiste', descripcion: 'Cuenta un chiste que haga reír a al menos 3 personas', dificultad: 'facil', puntos: 5 },
    { id: '7', titulo: 'Habla sin decir "eh"', descripcion: 'Habla por 1 minuto sin decir "eh" o "mmm"', dificultad: 'medio', puntos: 10 },
    { id: '8', titulo: 'Canta operático', descripcion: 'Canta una canción completa en estilo operático', dificultad: 'dificil', puntos: 20 },
    { id: '9', titulo: 'Declaración dramática', descripcion: 'Haz una declaración de amor dramática a un objeto', dificultad: 'medio', puntos: 10 },
    { id: '10', titulo: 'Actúa una escena', descripcion: 'Actúa una escena famosa de película', dificultad: 'dificil', puntos: 20 }
  ];

  const insertReto = db.prepare('INSERT OR IGNORE INTO retos (id, titulo, descripcion, dificultad, puntos) VALUES (?, ?, ?, ?, ?)');
  retos.forEach(reto => {
    insertReto.run(reto.id, reto.titulo, reto.descripcion, reto.dificultad, reto.puntos);
  });
  insertReto.finalize();

  console.log('Base de datos inicializada correctamente');
});

module.exports = db;
