import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Torneos = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [torneos, setTorneos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [predicciones, setPredicciones] = useState({});
  const [torneoSeleccionado, setTorneoSeleccionado] = useState(null);
  const [ganadorSeleccionado, setGanadorSeleccionado] = useState('');
  const [segundoSeleccionado, setSegundoSeleccionado] = useState('');

  useEffect(() => {
    cargarTorneos();
    cargarUsuarios();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('nuevo_torneo', (torneo) => {
        setTorneos(prev => [torneo, ...prev]);
      });

      socket.on('torneo_finalizado', ({ torneo_id }) => {
        cargarTorneos();
      });
    }

    return () => {
      if (socket) {
        socket.off('nuevo_torneo');
        socket.off('torneo_finalizado');
      }
    };
  }, [socket]);

  const cargarTorneos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/torneos`);
      setTorneos(response.data);
      
      // Cargar predicciones del usuario
      const predResponse = await axios.get(`${API_URL}/api/predicciones/usuario/${user.id}`);
      const predMap = {};
      predResponse.data.forEach(pred => {
        predMap[pred.torneo_id] = pred;
      });
      setPredicciones(predMap);
    } catch (error) {
      console.error('Error al cargar torneos:', error);
    }
  };

  const cargarUsuarios = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/usuarios`);
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    }
  };

  const handlePrediccion = async (e) => {
    e.preventDefault();
    
    if (!ganadorSeleccionado) {
      alert('Por favor selecciona un ganador');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/predicciones`, {
        torneo_id: torneoSeleccionado.id,
        usuario_id: user.id,
        prediccion_ganador_id: ganadorSeleccionado,
        prediccion_segundo_id: segundoSeleccionado || null
      });

      alert('¡Predicción guardada!');
      setTorneoSeleccionado(null);
      setGanadorSeleccionado('');
      setSegundoSeleccionado('');
      cargarTorneos();
    } catch (error) {
      console.error('Error al guardar predicción:', error);
      alert('Error al guardar la predicción');
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      'pendiente': <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded">⏳ Pendiente</span>,
      'en_curso': <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">▶️ En Curso</span>,
      'finalizado': <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">✓ Finalizado</span>
    };
    return badges[estado] || estado;
  };

  const getNombreUsuario = (id) => {
    const usuario = usuarios.find(u => u.id === id);
    return usuario ? (usuario.nickname || usuario.nombre) : 'Desconocido';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">🏆 Torneos y Predicciones</h1>
          <p className="text-sm opacity-90">Haz tus predicciones y gana puntos</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Lista de torneos */}
        <div className="space-y-4">
          {torneos.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Aún no hay torneos disponibles
            </div>
          ) : (
            torneos.map((torneo) => {
              const miPrediccion = predicciones[torneo.id];
              const puedePredecir = torneo.estado === 'pendiente' && !miPrediccion;

              return (
                <div key={torneo.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{torneo.nombre}</h3>
                      <p className="text-sm text-gray-600">{torneo.tipo}</p>
                    </div>
                    {getEstadoBadge(torneo.estado)}
                  </div>

                  {torneo.estado === 'finalizado' && (
                    <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4">
                      <div className="font-bold text-green-800">🥇 Ganador: {getNombreUsuario(torneo.ganador_id)}</div>
                      {torneo.segundo_id && (
                        <div className="text-green-700">🥈 Segundo: {getNombreUsuario(torneo.segundo_id)}</div>
                      )}
                      {miPrediccion && miPrediccion.puntos_ganados > 0 && (
                        <div className="mt-2 text-green-600 font-bold">
                          ¡Ganaste {miPrediccion.puntos_ganados} puntos! 🎉
                        </div>
                      )}
                    </div>
                  )}

                  {miPrediccion && (
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                      <div className="font-bold text-blue-800 mb-1">Tu predicción:</div>
                      <div className="text-blue-700">
                        🥇 Ganador: {getNombreUsuario(miPrediccion.prediccion_ganador_id)}
                      </div>
                      {miPrediccion.prediccion_segundo_id && (
                        <div className="text-blue-700">
                          🥈 Segundo: {getNombreUsuario(miPrediccion.prediccion_segundo_id)}
                        </div>
                      )}
                    </div>
                  )}

                  {puedePredecir && (
                    <button
                      onClick={() => setTorneoSeleccionado(torneo)}
                      className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition"
                    >
                      Hacer Predicción 🔮
                    </button>
                  )}

                  {torneo.estado === 'pendiente' && miPrediccion && (
                    <div className="text-sm text-gray-600">
                      ✓ Ya hiciste tu predicción. Espera a que inicie el torneo.
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Modal de predicción */}
        {torneoSeleccionado && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Predicción: {torneoSeleccionado.nombre}
              </h3>

              <form onSubmit={handlePrediccion} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Quién ganará? *
                  </label>
                  <select
                    value={ganadorSeleccionado}
                    onChange={(e) => setGanadorSeleccionado(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Selecciona un jugador</option>
                    {usuarios.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.nickname || u.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Quién quedará segundo? (opcional)
                  </label>
                  <select
                    value={segundoSeleccionado}
                    onChange={(e) => setSegundoSeleccionado(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Selecciona un jugador</option>
                    {usuarios.filter(u => u.id !== ganadorSeleccionado).map(u => (
                      <option key={u.id} value={u.id}>
                        {u.nickname || u.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded">
                  💡 Puntos: Ganador correcto = 15pts, Segundo correcto = 10pts
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setTorneoSeleccionado(null)}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Torneos;
