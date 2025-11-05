import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Playlist = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [canciones, setCanciones] = useState([]);
  const [nombreCancion, setNombreCancion] = useState('');
  const [artista, setArtista] = useState('');
  const [misVotos, setMisVotos] = useState(new Set());

  useEffect(() => {
    cargarCanciones();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('nueva_cancion', (cancion) => {
        setCanciones(prev => [...prev, cancion].sort((a, b) => b.votos - a.votos));
      });

      socket.on('voto_cancion', ({ cancion_id, votos }) => {
        setCanciones(prev => prev.map(c => 
          c.id === cancion_id ? { ...c, votos } : c
        ).sort((a, b) => b.votos - a.votos));
      });

      socket.on('cancion_reproducida', ({ cancion_id }) => {
        setCanciones(prev => prev.filter(c => c.id !== cancion_id));
      });
    }

    return () => {
      if (socket) {
        socket.off('nueva_cancion');
        socket.off('voto_cancion');
        socket.off('cancion_reproducida');
      }
    };
  }, [socket]);

  const cargarCanciones = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/canciones`);
      setCanciones(response.data);
    } catch (error) {
      console.error('Error al cargar canciones:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!nombreCancion.trim()) {
      alert('Por favor ingresa el nombre de la canción');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/canciones`, {
        usuario_id: user.id,
        nombre_cancion: nombreCancion.trim(),
        artista: artista.trim()
      });

      setNombreCancion('');
      setArtista('');
    } catch (error) {
      console.error('Error al agregar canción:', error);
      alert('Error al agregar la canción');
    }
  };

  const votar = async (cancion_id) => {
    if (misVotos.has(cancion_id)) {
      return;
    }

    try {
      await axios.post(`${API_URL}/api/canciones/${cancion_id}/votar`, {
        usuario_id: user.id
      });
      setMisVotos(prev => new Set([...prev, cancion_id]));
    } catch (error) {
      if (error.response?.status === 400) {
        alert(error.response.data.error);
      } else {
        alert('Error al votar');
      }
      console.error('Error al votar:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">🎵 Playlist Battle</h1>
          <p className="text-sm opacity-90">Agrega y vota por tus canciones favoritas</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Agregar canción */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Agregar Canción</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de la canción *
              </label>
              <input
                type="text"
                value={nombreCancion}
                onChange={(e) => setNombreCancion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Bohemian Rhapsody"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Artista (opcional)
              </label>
              <input
                type="text"
                value={artista}
                onChange={(e) => setArtista(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Queen"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-600 transition"
            >
              Agregar a la Playlist 🎶
            </button>
          </form>
        </div>

        {/* Lista de canciones */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Playlist Actual ({canciones.length} canciones)
          </h2>
          
          {canciones.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Aún no hay canciones. ¡Sé el primero en agregar una!
            </div>
          ) : (
            <div className="space-y-3">
              {canciones.map((cancion, index) => (
                <div key={cancion.id} className="bg-white rounded-lg shadow-md p-4 flex items-center justify-between hover:shadow-lg transition">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className={`text-2xl font-bold ${index < 3 ? 'text-yellow-500' : 'text-gray-400'}`}>
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">{cancion.nombre_cancion}</div>
                      <div className="text-sm text-gray-600">
                        {cancion.artista && `${cancion.artista} • `}
                        Sugerida por {cancion.nickname || cancion.nombre}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{cancion.votos}</div>
                      <div className="text-xs text-gray-500">votos</div>
                    </div>
                    
                    {cancion.usuario_id !== user.id && !misVotos.has(cancion.id) && (
                      <button
                        onClick={() => votar(cancion.id)}
                        className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition"
                      >
                        👍 Votar
                      </button>
                    )}
                    {misVotos.has(cancion.id) && (
                      <span className="text-sm text-green-600 font-medium">✓ Votaste</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Playlist;
