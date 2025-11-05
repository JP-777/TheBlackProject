import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';

const Ranking = () => {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    cargarRanking();
    
    // Actualizar cada 30 segundos
    const interval = setInterval(cargarRanking, 30000);
    return () => clearInterval(interval);
  }, []);

  const cargarRanking = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/usuarios`);
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error al cargar ranking:', error);
    }
  };

  const getPosicionEmoji = (posicion) => {
    if (posicion === 1) return '🥇';
    if (posicion === 2) return '🥈';
    if (posicion === 3) return '🥉';
    return `#${posicion}`;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">📊 Ranking General</h1>
          <p className="text-sm opacity-90">Tabla de posiciones actualizada</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Podio - Top 3 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">🏆 Podio</h2>
          <div className="grid grid-cols-3 gap-4 items-end">
            {/* Segundo lugar */}
            {usuarios[1] && (
              <div className="bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg shadow-lg p-6 text-center transform translate-y-4">
                <div className="text-5xl mb-2">🥈</div>
                <div className={`font-bold text-lg ${usuarios[1].id === user.id ? 'text-white' : 'text-gray-800'}`}>
                  {usuarios[1].nickname || usuarios[1].nombre}
                </div>
                <div className="text-3xl font-bold text-white mt-2">{usuarios[1].puntos_totales}</div>
                <div className="text-sm text-gray-700">puntos</div>
              </div>
            )}

            {/* Primer lugar */}
            {usuarios[0] && (
              <div className="bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-lg shadow-2xl p-6 text-center">
                <div className="text-6xl mb-2">🥇</div>
                <div className={`font-bold text-xl ${usuarios[0].id === user.id ? 'text-white' : 'text-gray-800'}`}>
                  {usuarios[0].nickname || usuarios[0].nombre}
                </div>
                <div className="text-4xl font-bold text-white mt-2">{usuarios[0].puntos_totales}</div>
                <div className="text-sm text-gray-700">puntos</div>
              </div>
            )}

            {/* Tercer lugar */}
            {usuarios[2] && (
              <div className="bg-gradient-to-br from-orange-300 to-orange-500 rounded-lg shadow-lg p-6 text-center transform translate-y-8">
                <div className="text-5xl mb-2">🥉</div>
                <div className={`font-bold text-lg ${usuarios[2].id === user.id ? 'text-white' : 'text-gray-800'}`}>
                  {usuarios[2].nickname || usuarios[2].nombre}
                </div>
                <div className="text-3xl font-bold text-white mt-2">{usuarios[2].puntos_totales}</div>
                <div className="text-sm text-gray-700">puntos</div>
              </div>
            )}
          </div>
        </div>

        {/* Tabla completa */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4">
            <h2 className="text-xl font-bold">Clasificación Completa</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {usuarios.map((usuario, index) => (
              <div
                key={usuario.id}
                className={`flex items-center justify-between p-4 hover:bg-gray-50 transition ${
                  usuario.id === user.id ? 'bg-purple-50 border-l-4 border-purple-500' : ''
                }`}
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className={`text-2xl font-bold w-12 text-center ${
                    index < 3 ? '' : 'text-gray-500'
                  }`}>
                    {getPosicionEmoji(index + 1)}
                  </div>
                  
                  <div className="flex-1">
                    <div className={`font-bold text-lg ${
                      usuario.id === user.id ? 'text-purple-700' : 'text-gray-800'
                    }`}>
                      {usuario.nickname || usuario.nombre}
                      {usuario.id === user.id && (
                        <span className="ml-2 text-sm text-purple-600">(Tú)</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">
                    {usuario.puntos_totales}
                  </div>
                  <div className="text-sm text-gray-500">puntos</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leyenda de puntos */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">💡 Cómo ganar puntos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+50</span>
              <span className="text-gray-700">Ganar torneo</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+30</span>
              <span className="text-gray-700">Segundo lugar torneo</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+20</span>
              <span className="text-gray-700">Foto ganadora / Reto difícil</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+15</span>
              <span className="text-gray-700">Predicción ganador correcta</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+10</span>
              <span className="text-gray-700">Predicción segundo correcta / Reto medio</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+5</span>
              <span className="text-gray-700">Reto fácil</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+3</span>
              <span className="text-gray-700">Participar en actividad</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 font-bold">+2</span>
              <span className="text-gray-700">Escribir dedicatoria</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ranking;
