import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';

const Admin = () => {
  const { user } = useAuth();
  const [torneos, setTorneos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [retosCompletados, setRetosCompletados] = useState([]);
  const [nuevoTorneo, setNuevoTorneo] = useState({ nombre: '', tipo: '' });
  const [torneoFinalizar, setTorneoFinalizar] = useState(null);
  const [ganadorId, setGanadorId] = useState('');
  const [segundoId, setSegundoId] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [torneosRes, usuariosRes, retosRes] = await Promise.all([
        axios.get(`${API_URL}/api/torneos`),
        axios.get(`${API_URL}/api/usuarios`),
        axios.get(`${API_URL}/api/retos/completados`)
      ]);
      
      setTorneos(torneosRes.data);
      setUsuarios(usuariosRes.data);
      setRetosCompletados(retosRes.data.filter(r => !r.verificado));
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const crearTorneo = async (e) => {
    e.preventDefault();
    
    if (!nuevoTorneo.nombre || !nuevoTorneo.tipo) {
      alert('Completa todos los campos');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/torneos`, nuevoTorneo);
      setNuevoTorneo({ nombre: '', tipo: '' });
      cargarDatos();
      alert('Torneo creado exitosamente');
    } catch (error) {
      console.error('Error al crear torneo:', error);
      alert('Error al crear torneo');
    }
  };

  const finalizarTorneo = async () => {
    if (!ganadorId) {
      alert('Selecciona un ganador');
      return;
    }

    try {
      await axios.post(`${API_URL}/api/torneos/${torneoFinalizar.id}/finalizar`, {
        ganador_id: ganadorId,
        segundo_id: segundoId || null
      });
      
      setTorneoFinalizar(null);
      setGanadorId('');
      setSegundoId('');
      cargarDatos();
      alert('Torneo finalizado. Puntos otorgados.');
    } catch (error) {
      console.error('Error al finalizar torneo:', error);
      alert('Error al finalizar torneo');
    }
  };

  const verificarReto = async (retoId) => {
    try {
      await axios.post(`${API_URL}/api/retos/verificar/${retoId}`);
      cargarDatos();
      alert('Reto verificado. Puntos otorgados.');
    } catch (error) {
      console.error('Error al verificar reto:', error);
      alert('Error al verificar reto');
    }
  };

  const marcarCancionReproducida = async (cancionId) => {
    try {
      await axios.post(`${API_URL}/api/canciones/${cancionId}/marcar-reproducida`);
      alert('Canción marcada como reproducida');
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getNombreUsuario = (id) => {
    const usuario = usuarios.find(u => u.id === id);
    return usuario ? (usuario.nickname || usuario.nombre) : 'Desconocido';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">⚙️ Panel de Administración</h1>
          <p className="text-sm opacity-90">Gestiona torneos y verifica retos</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Crear Torneo */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Crear Nuevo Torneo</h2>
          <form onSubmit={crearTorneo} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Torneo
                </label>
                <input
                  type="text"
                  value={nuevoTorneo.nombre}
                  onChange={(e) => setNuevoTorneo({...nuevoTorneo, nombre: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Ej: Torneo SSBU"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo
                </label>
                <select
                  value={nuevoTorneo.tipo}
                  onChange={(e) => setNuevoTorneo({...nuevoTorneo, tipo: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Seleccionar...</option>
                  <option value="SSBU">Super Smash Bros Ultimate</option>
                  <option value="Clash Royale">Clash Royale</option>
                  <option value="Poker">Poker</option>
                  <option value="Billar">Billar</option>
                  <option value="Fútbol">Fútbol</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
            >
              Crear Torneo
            </button>
          </form>
        </div>

        {/* Gestionar Torneos */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Gestionar Torneos</h2>
          <div className="space-y-3">
            {torneos.filter(t => t.estado !== 'finalizado').map((torneo) => (
              <div key={torneo.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-center">
                <div>
                  <div className="font-bold text-gray-800">{torneo.nombre}</div>
                  <div className="text-sm text-gray-600">{torneo.tipo} • {torneo.estado}</div>
                </div>
                {torneo.estado !== 'finalizado' && (
                  <button
                    onClick={() => setTorneoFinalizar(torneo)}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                  >
                    Finalizar
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Verificar Retos */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Retos Pendientes de Verificación ({retosCompletados.length})
          </h2>
          <div className="space-y-3">
            {retosCompletados.map((reto) => (
              <div key={reto.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {reto.evidencia_url && (
                      <img
                        src={`${API_URL}${reto.evidencia_url}`}
                        alt="Evidencia"
                        className="w-24 h-24 object-cover rounded"
                      />
                    )}
                    <div>
                      <div className="font-bold text-gray-800">{reto.titulo}</div>
                      <div className="text-sm text-gray-600">
                        Por: {getNombreUsuario(reto.usuario_id)}
                      </div>
                      <div className="text-sm text-gray-600">
                        Puntos: {reto.puntos} • Dificultad: {reto.dificultad}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => verificarReto(reto.id)}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                  >
                    ✓ Verificar
                  </button>
                </div>
              </div>
            ))}
            {retosCompletados.length === 0 && (
              <div className="text-center text-gray-500 py-4">
                No hay retos pendientes de verificación
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Finalizar Torneo */}
      {torneoFinalizar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Finalizar: {torneoFinalizar.nombre}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ganador (1er Lugar) *
                </label>
                <select
                  value={ganadorId}
                  onChange={(e) => setGanadorId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Seleccionar...</option>
                  {usuarios.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.nickname || u.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Segundo Lugar (opcional)
                </label>
                <select
                  value={segundoId}
                  onChange={(e) => setSegundoId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Seleccionar...</option>
                  {usuarios.filter(u => u.id !== ganadorId).map(u => (
                    <option key={u.id} value={u.id}>
                      {u.nickname || u.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setTorneoFinalizar(null)}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={finalizarTorneo}
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                >
                  Finalizar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
