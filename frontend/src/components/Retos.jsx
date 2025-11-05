import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Retos = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [retos, setRetos] = useState([]);
  const [retosCompletados, setRetosCompletados] = useState([]);
  const [retoActual, setRetoActual] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    cargarRetos();
    cargarRetosCompletados();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('reto_completado', (reto) => {
        setRetosCompletados(prev => [reto, ...prev]);
      });

      socket.on('reto_verificado', () => {
        cargarRetosCompletados();
      });
    }

    return () => {
      if (socket) {
        socket.off('reto_completado');
        socket.off('reto_verificado');
      }
    };
  }, [socket]);

  const cargarRetos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/retos`);
      setRetos(response.data);
    } catch (error) {
      console.error('Error al cargar retos:', error);
    }
  };

  const cargarRetosCompletados = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/retos/completados`);
      setRetosCompletados(response.data);
    } catch (error) {
      console.error('Error al cargar retos completados:', error);
    }
  };

  const tomarRetoRandom = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/retos/random`);
      setRetoActual(response.data);
    } catch (error) {
      console.error('Error al obtener reto random:', error);
      alert('Error al obtener reto');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('El archivo no debe superar 10MB');
        return;
      }
      setArchivo(file);
    }
  };

  const completarReto = async () => {
    if (!archivo) {
      alert('Por favor sube evidencia del reto completado');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('evidencia', archivo);
    formData.append('reto_id', retoActual.id);
    formData.append('usuario_id', user.id);

    try {
      await axios.post(`${API_URL}/api/retos/completar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('¡Reto completado! Espera a que sea verificado para ganar puntos.');
      setRetoActual(null);
      setArchivo(null);
    } catch (error) {
      console.error('Error al completar reto:', error);
      alert('Error al completar el reto');
    } finally {
      setUploading(false);
    }
  };

  const getDificultadBadge = (dificultad) => {
    const badges = {
      'facil': <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded">Fácil</span>,
      'medio': <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded">Medio</span>,
      'dificil': <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-0.5 rounded">Difícil</span>
    };
    return badges[dificultad] || dificultad;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">🎯 Retos Express</h1>
          <p className="text-sm opacity-90">Completa desafíos y gana puntos</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tomar reto */}
        {!retoActual ? (
          <div className="bg-white rounded-lg shadow-md p-8 mb-6 text-center">
            <div className="text-6xl mb-4">🎲</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">¿Listo para un desafío?</h2>
            <p className="text-gray-600 mb-6">Toma un reto al azar y complétalo para ganar puntos</p>
            <button
              onClick={tomarRetoRandom}
              className="bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold py-3 px-8 rounded-lg hover:from-green-600 hover:to-teal-600 transition text-lg"
            >
              Tomar Reto Aleatorio 🎯
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{retoActual.titulo}</h2>
                <p className="text-gray-600 mt-2">{retoActual.descripcion}</p>
              </div>
              {getDificultadBadge(retoActual.dificultad)}
            </div>

            <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4">
              <div className="font-bold text-green-800">
                🏆 Recompensa: {retoActual.puntos} puntos
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sube evidencia (foto o video)
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
                {archivo && (
                  <div className="mt-2 text-sm text-green-600">
                    ✓ {archivo.name}
                  </div>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setRetoActual(null);
                    setArchivo(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={completarReto}
                  disabled={uploading || !archivo}
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition disabled:opacity-50"
                >
                  {uploading ? 'Subiendo...' : 'Completar Reto ✓'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de todos los retos */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Todos los Retos Disponibles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {retos.map((reto) => (
              <div key={reto.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-800">{reto.titulo}</h3>
                  {getDificultadBadge(reto.dificultad)}
                </div>
                <p className="text-sm text-gray-600 mb-2">{reto.descripcion}</p>
                <div className="text-green-600 font-bold">🏆 {reto.puntos} puntos</div>
              </div>
            ))}
          </div>
        </div>

        {/* Retos completados recientemente */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Retos Completados Recientemente ({retosCompletados.length})
          </h2>
          
          {retosCompletados.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Aún nadie ha completado retos
            </div>
          ) : (
            <div className="space-y-3">
              {retosCompletados.slice(0, 10).map((rc) => (
                <div key={rc.id} className="bg-white rounded-lg shadow-md p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {rc.evidencia_url && (
                      <img
                        src={`${API_URL}${rc.evidencia_url}`}
                        alt="Evidencia"
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div>
                      <div className="font-bold text-gray-800">{rc.titulo}</div>
                      <div className="text-sm text-gray-600">
                        Por {rc.nickname || rc.nombre}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    {rc.verificado ? (
                      <span className="text-green-600 font-bold">✓ Verificado</span>
                    ) : (
                      <span className="text-yellow-600 font-bold">⏳ Pendiente</span>
                    )}
                    <div className="text-sm text-gray-500">{rc.puntos} pts</div>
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

export default Retos;
