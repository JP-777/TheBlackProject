const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configuración de Multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fs = require('fs');
    const dir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// ==================== USUARIOS ====================

app.post('/api/usuarios/register', (req, res) => {
  const { nombre, nickname } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT INTO usuarios (id, nombre, nickname) VALUES (?, ?, ?)',
    [id, nombre, nickname || nombre],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id, nombre, nickname: nickname || nombre, puntos_totales: 0 });
    }
  );
});

app.get('/api/usuarios', (req, res) => {
  db.all('SELECT * FROM usuarios ORDER BY puntos_totales DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/usuarios/:id', (req, res) => {
  db.get('SELECT * FROM usuarios WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

// ==================== FOTOS ====================

app.post('/api/fotos/upload', upload.single('imagen'), (req, res) => {
  const { usuario_id, descripcion } = req.body;
  const id = uuidv4();
  const url_imagen = `/uploads/${req.file.filename}`;

  db.get('SELECT value FROM configuracion WHERE key = ?', ['ronda_fotos_actual'], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const ronda = parseInt(row.value);

    db.run(
      'INSERT INTO fotos (id, usuario_id, url_imagen, descripcion, ronda) VALUES (?, ?, ?, ?, ?)',
      [id, usuario_id, url_imagen, descripcion, ronda],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const foto = { id, usuario_id, url_imagen, descripcion, ronda, votos: 0, ganadora: 0 };
        io.emit('nueva_foto', foto);
        res.json(foto);
      }
    );
  });
});

app.get('/api/fotos/ronda/:ronda', (req, res) => {
  db.all(
    `SELECT f.*, u.nombre, u.nickname 
     FROM fotos f 
     JOIN usuarios u ON f.usuario_id = u.id 
     WHERE f.ronda = ? 
     ORDER BY f.votos DESC, f.timestamp ASC`,
    [req.params.ronda],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

app.post('/api/fotos/:id/votar', (req, res) => {
  const { usuario_id } = req.body;
  const foto_id = req.params.id;
  const voto_id = uuidv4();

  // Verificar que no haya votado ya en esta ronda
  db.get(
    `SELECT COUNT(*) as count FROM votos_fotos vf
     JOIN fotos f1 ON vf.foto_id = f1.id
     JOIN fotos f2 ON f2.id = ?
     WHERE vf.usuario_id = ? AND f1.ronda = f2.ronda`,
    [foto_id, usuario_id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (row.count > 0) {
        return res.status(400).json({ error: 'Ya votaste en esta ronda' });
      }

      db.run(
        'INSERT INTO votos_fotos (id, foto_id, usuario_id) VALUES (?, ?, ?)',
        [voto_id, foto_id, usuario_id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          db.run('UPDATE fotos SET votos = votos + 1 WHERE id = ?', [foto_id], function(err) {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            db.get('SELECT votos FROM fotos WHERE id = ?', [foto_id], (err, row) => {
              if (err) {
                return res.status(500).json({ error: err.message });
              }
              io.emit('voto_foto', { foto_id, votos: row.votos });
              res.json({ success: true, votos: row.votos });
            });
          });
        }
      );
    }
  );
});

app.get('/api/fotos/config/ronda-actual', (req, res) => {
  db.get('SELECT value FROM configuracion WHERE key = ?', ['ronda_fotos_actual'], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ ronda: parseInt(row.value) });
  });
});

// ==================== CANCIONES ====================

app.post('/api/canciones', (req, res) => {
  const { usuario_id, nombre_cancion, artista } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT INTO canciones (id, usuario_id, nombre_cancion, artista) VALUES (?, ?, ?, ?)',
    [id, usuario_id, nombre_cancion, artista],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const cancion = { id, usuario_id, nombre_cancion, artista, votos: 0, reproducida: 0 };
      io.emit('nueva_cancion', cancion);
      res.json(cancion);
    }
  );
});

app.get('/api/canciones', (req, res) => {
  db.all(
    `SELECT c.*, u.nombre, u.nickname 
     FROM canciones c 
     JOIN usuarios u ON c.usuario_id = u.id 
     WHERE c.reproducida = 0
     ORDER BY c.votos DESC, c.timestamp ASC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

app.post('/api/canciones/:id/votar', (req, res) => {
  const { usuario_id } = req.body;
  const cancion_id = req.params.id;
  const voto_id = uuidv4();

  // Verificar si ya votó por esta canción
  db.get(
    'SELECT COUNT(*) as count FROM votos_canciones WHERE cancion_id = ? AND usuario_id = ?',
    [cancion_id, usuario_id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (row.count > 0) {
        return res.status(400).json({ error: 'Ya votaste por esta canción' });
      }

      db.run(
        'INSERT INTO votos_canciones (id, cancion_id, usuario_id) VALUES (?, ?, ?)',
        [voto_id, cancion_id, usuario_id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          db.run('UPDATE canciones SET votos = votos + 1 WHERE id = ?', [cancion_id], function(err) {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            db.get('SELECT votos FROM canciones WHERE id = ?', [cancion_id], (err, row) => {
              if (err) {
                return res.status(500).json({ error: err.message });
              }
              io.emit('voto_cancion', { cancion_id, votos: row.votos });
              res.json({ success: true, votos: row.votos });
            });
          });
        }
      );
    }
  );
});

app.post('/api/canciones/:id/marcar-reproducida', (req, res) => {
  db.run('UPDATE canciones SET reproducida = 1 WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    io.emit('cancion_reproducida', { cancion_id: req.params.id });
    res.json({ success: true });
  });
});

// ==================== TORNEOS ====================

app.post('/api/torneos', (req, res) => {
  const { nombre, tipo } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT INTO torneos (id, nombre, tipo) VALUES (?, ?, ?)',
    [id, nombre, tipo],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const torneo = { id, nombre, tipo, estado: 'pendiente' };
      io.emit('nuevo_torneo', torneo);
      res.json(torneo);
    }
  );
});

app.get('/api/torneos', (req, res) => {
  db.all('SELECT * FROM torneos ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/torneos/:id', (req, res) => {
  db.get('SELECT * FROM torneos WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

app.post('/api/torneos/:id/finalizar', (req, res) => {
  const { ganador_id, segundo_id } = req.body;
  const torneo_id = req.params.id;

  db.run(
    'UPDATE torneos SET estado = ?, ganador_id = ?, segundo_id = ? WHERE id = ?',
    ['finalizado', ganador_id, segundo_id, torneo_id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Dar puntos al ganador y segundo lugar
      db.run('UPDATE usuarios SET puntos_totales = puntos_totales + 50 WHERE id = ?', [ganador_id]);
      if (segundo_id) {
        db.run('UPDATE usuarios SET puntos_totales = puntos_totales + 30 WHERE id = ?', [segundo_id]);
      }

      // Calcular puntos de predicciones
      db.all(
        'SELECT * FROM predicciones WHERE torneo_id = ?',
        [torneo_id],
        (err, predicciones) => {
          if (err) return;

          predicciones.forEach(pred => {
            let puntos = 0;
            if (pred.prediccion_ganador_id === ganador_id) puntos += 15;
            if (pred.prediccion_segundo_id === segundo_id) puntos += 10;

            if (puntos > 0) {
              db.run('UPDATE predicciones SET puntos_ganados = ? WHERE id = ?', [puntos, pred.id]);
              db.run('UPDATE usuarios SET puntos_totales = puntos_totales + ? WHERE id = ?', [puntos, pred.usuario_id]);
            }
          });

          io.emit('torneo_finalizado', { torneo_id, ganador_id, segundo_id });
          res.json({ success: true });
        }
      );
    }
  );
});

// ==================== PREDICCIONES ====================

app.post('/api/predicciones', (req, res) => {
  const { torneo_id, usuario_id, prediccion_ganador_id, prediccion_segundo_id } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT OR REPLACE INTO predicciones (id, torneo_id, usuario_id, prediccion_ganador_id, prediccion_segundo_id) VALUES (?, ?, ?, ?, ?)',
    [id, torneo_id, usuario_id, prediccion_ganador_id, prediccion_segundo_id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id, torneo_id, usuario_id, prediccion_ganador_id, prediccion_segundo_id });
    }
  );
});

app.get('/api/predicciones/torneo/:torneo_id', (req, res) => {
  db.all(
    `SELECT p.*, u.nombre, u.nickname, u1.nombre as nombre_ganador, u2.nombre as nombre_segundo
     FROM predicciones p
     JOIN usuarios u ON p.usuario_id = u.id
     LEFT JOIN usuarios u1 ON p.prediccion_ganador_id = u1.id
     LEFT JOIN usuarios u2 ON p.prediccion_segundo_id = u2.id
     WHERE p.torneo_id = ?`,
    [req.params.torneo_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

app.get('/api/predicciones/usuario/:usuario_id', (req, res) => {
  db.all(
    `SELECT p.*, t.nombre as nombre_torneo
     FROM predicciones p
     JOIN torneos t ON p.torneo_id = t.id
     WHERE p.usuario_id = ?`,
    [req.params.usuario_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ==================== DEDICATORIAS ====================

app.post('/api/dedicatorias', (req, res) => {
  const { usuario_id, texto, categoria } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT INTO dedicatorias (id, usuario_id, texto, categoria) VALUES (?, ?, ?, ?)',
    [id, usuario_id, texto, categoria],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.run('UPDATE usuarios SET puntos_totales = puntos_totales + 2 WHERE id = ?', [usuario_id]);

      db.get(
        `SELECT d.*, u.nombre, u.nickname FROM dedicatorias d
         JOIN usuarios u ON d.usuario_id = u.id
         WHERE d.id = ?`,
        [id],
        (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          io.emit('nueva_dedicatoria', row);
          res.json(row);
        }
      );
    }
  );
});

app.get('/api/dedicatorias', (req, res) => {
  db.all(
    `SELECT d.*, u.nombre, u.nickname 
     FROM dedicatorias d 
     JOIN usuarios u ON d.usuario_id = u.id 
     ORDER BY d.timestamp DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ==================== RETOS ====================

app.get('/api/retos', (req, res) => {
  db.all('SELECT * FROM retos WHERE activo = 1', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/retos/random', (req, res) => {
  db.get('SELECT * FROM retos WHERE activo = 1 ORDER BY RANDOM() LIMIT 1', [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

app.post('/api/retos/completar', upload.single('evidencia'), (req, res) => {
  const { reto_id, usuario_id } = req.body;
  const id = uuidv4();
  const evidencia_url = req.file ? `/uploads/${req.file.filename}` : null;

  db.run(
    'INSERT INTO retos_completados (id, reto_id, usuario_id, evidencia_url) VALUES (?, ?, ?, ?)',
    [id, reto_id, usuario_id, evidencia_url],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get(
        `SELECT rc.*, r.titulo, r.descripcion, r.puntos, r.dificultad, u.nombre, u.nickname
         FROM retos_completados rc
         JOIN retos r ON rc.reto_id = r.id
         JOIN usuarios u ON rc.usuario_id = u.id
         WHERE rc.id = ?`,
        [id],
        (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          io.emit('reto_completado', row);
          res.json(row);
        }
      );
    }
  );
});

app.post('/api/retos/verificar/:id', (req, res) => {
  const reto_completado_id = req.params.id;

  db.get('SELECT * FROM retos_completados WHERE id = ?', [reto_completado_id], (err, retoComp) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    db.get('SELECT puntos FROM retos WHERE id = ?', [retoComp.reto_id], (err, reto) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.run('UPDATE retos_completados SET verificado = 1 WHERE id = ?', [reto_completado_id]);
      db.run('UPDATE usuarios SET puntos_totales = puntos_totales + ? WHERE id = ?', [reto.puntos, retoComp.usuario_id]);

      io.emit('reto_verificado', { id: reto_completado_id, usuario_id: retoComp.usuario_id, puntos: reto.puntos });
      res.json({ success: true, puntos: reto.puntos });
    });
  });
});

app.get('/api/retos/completados', (req, res) => {
  db.all(
    `SELECT rc.*, r.titulo, r.descripcion, r.puntos, r.dificultad, u.nombre, u.nickname
     FROM retos_completados rc
     JOIN retos r ON rc.reto_id = r.id
     JOIN usuarios u ON rc.usuario_id = u.id
     ORDER BY rc.timestamp DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ==================== RANKING ====================

app.get('/api/ranking', (req, res) => {
  db.all('SELECT * FROM usuarios ORDER BY puntos_totales DESC LIMIT 10', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// ==================== SOCKET.IO ====================

io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
  });

  socket.on('notificar_actividad', (data) => {
    io.emit('notificacion', data);
  });
});

// ==================== SERVIDOR ====================

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
  console.log(`Accede desde tu red local en: http://[TU_IP_LOCAL]:${PORT}`);
});
