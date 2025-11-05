import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Dedicatorias = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [dedicatorias, setDedicatorias] = useState([]);
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('recuerdo');

  useEffect(() => {
    cargarDedicatorias();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('nueva_dedicatoria', (dedicatoria) => {
        setDedicatorias(prev => [dedicatoria, ...prev]);
      });
    }

    return () => {
      if (socket) {
        socket.off('nueva_dedicatoria');
      }
    };
  }, [socket]);

  const cargarDedicatorias = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/dedicatorias`);
      setDedicatorias(response.data);
    } catch (error) {
      console.error('Error al cargar dedicatorias:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!texto.trim()) {
      alert('Por favor escribe un mensaje');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/dedicatorias`, {
        usuario_id: user.id,
        texto: texto.trim(),
        categoria
      });

      setTexto('');
      setCategoria('recuerdo');
      alert('¡Dedicatoria publicada! +2 puntos 🎉');
    } catch (error) {
      console.error('Error al publicar dedicatoria:', error);
      alert('Error al publicar la dedicatoria');
    }
  };

  const getCategoriaInfo = (cat) => {
    const categorias = {
      'recuerdo': { emoji: '📸', nombre: 'Recuerdo', color: 'blue' },
      'admiracion': { emoji: '⭐', nombre: 'Admiración', color: 'yellow' },
      'anecdota': { emoji: '😂', nombre: 'Anécdota', color: 'green' }
    };
    return categorias[cat] || categorias['recuerdo'];
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 to-red-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">💌 Muro de Dedicatorias</h1>
          <p className="text-sm opacity-90">Mensajes especiales para el cumpleañero</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Formulario */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Escribe tu Mensaje</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setCategoria('recuerdo')}
                  className={`p-3 rounded-lg border-2 transition ${
                    categoria === 'recuerdo'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-blue-300'
                  }`}
                >
                  <div className="text-2xl mb-1">📸</div>
                  <div className="text-xs font-medium">Recuerdo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setCategoria('admiracion')}
                  className={`p-3 rounded-lg border-2 transition ${
                    categoria === 'admiracion'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-300 hover:border-yellow-300'
                  }`}
                >
                  <div className="text-2xl mb-1">⭐</div>
                  <div className="text-xs font-medium">Admiración</div>
                </button>
                <button
                  type="button"
                  onClick={() => setCategoria('anecdota')}
                  className={`p-3 rounded-lg border-2 transition ${
                    categoria === 'anecdota'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 hover:border-green-300'
                  }`}
                >
                  <div className="text-2xl mb-1">😂</div>
                  <div className="text-xs font-medium">Anécdota</div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tu mensaje
              </label>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 resize-none"
                placeholder="Escribe algo especial..."
              />
              <div className="text-xs text-gray-500 mt-1">
                {texto.length}/500 caracteres
              </div>
            </div>

            <button
              type="submit"
              disabled={!texto.trim()}
              className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-bold py-3 px-4 rounded-lg hover:from-pink-600 hover:to-red-600 transition disabled:opacity-50"
            >
              Publicar Dedicatoria 💖
            </button>
          </form>
        </div>

        {/* Muro */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {dedicatorias.length} Dedicatorias
          </h2>
          
          {dedicatorias.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Aún no hay dedicatorias. ¡Sé el primero en escribir una!
            </div>
          ) : (
            <div className="space-y-4">
              {dedicatorias.map((dedicatoria) => {
                const catInfo = getCategoriaInfo(dedicatoria.categoria);
                return (
                  <div key={dedicatoria.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                    <div className="flex items-start space-x-4">
                      <div className="text-3xl">{catInfo.emoji}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="font-bold text-gray-800">
                              {dedicatoria.nickname || dedicatoria.nombre}
                            </span>
                            <span className={`ml-2 text-xs px-2 py-1 rounded bg-${catInfo.color}-100 text-${catInfo.color}-800`}>
                              {catInfo.nombre}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(dedicatoria.timestamp).toLocaleString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap">{dedicatoria.texto}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dedicatorias;
