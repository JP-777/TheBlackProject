import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { socket, isConnected } = useSocket();
  const [ranking, setRanking] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);

  useEffect(() => {
    cargarRanking();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('notificacion', (notif) => {
        setNotificaciones(prev => [notif, ...prev].slice(0, 5));
        
        // Mostrar notificación del navegador si está permitido
        if (Notification.permission === 'granted') {
          new Notification(notif.titulo, {
            body: notif.mensaje,
            icon: '/party-icon.png'
          });
        }
      });

      socket.on('reto_verificado', () => {
        cargarRanking();
      });

      socket.on('torneo_finalizado', () => {
        cargarRanking();
      });
    }

    return () => {
      if (socket) {
        socket.off('notificacion');
        socket.off('reto_verificado');
        socket.off('torneo_finalizado');
      }
    };
  }, [socket]);

  const cargarRanking = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/ranking`);
      setRanking(response.data);
    } catch (error) {
      console.error('Error al cargar ranking:', error);
    }
  };

  const solicitarNotificaciones = () => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  useEffect(() => {
    solicitarNotificaciones();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">🎉 Party App</h1>
              <p className="text-sm opacity-90">Hola, {user?.nickname || user?.nombre}!</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{user?.puntos_totales || 0}</div>
              <div className="text-sm opacity-90">puntos</div>
            </div>
          </div>
        </div>
      </div>

      {/* Estado de conexión */}
      {!isConnected && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 text-center">
          Reconectando al servidor...
        </div>
      )}

      {/* Notificaciones recientes */}
      {notificaciones.length > 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-3 max-w-7xl mx-auto mt-4">
          <div className="font-bold text-blue-800 mb-1">📢 Últimas notificaciones:</div>
          {notificaciones.map((notif, idx) => (
            <div key={idx} className="text-sm text-blue-700">
              • {notif.mensaje}
            </div>
          ))}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Actividades */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Actividades</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Link to="/fotos" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">📸</div>
              <div className="font-bold text-gray-800">Concurso de Fotos</div>
              <div className="text-sm text-gray-600 mt-1">Captura los mejores momentos</div>
            </Link>

            <Link to="/playlist" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">🎵</div>
              <div className="font-bold text-gray-800">Playlist Battle</div>
              <div className="text-sm text-gray-600 mt-1">Vota por tus favoritas</div>
            </Link>

            <Link to="/torneos" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">🏆</div>
              <div className="font-bold text-gray-800">Torneos</div>
              <div className="text-sm text-gray-600 mt-1">Predicciones y resultados</div>
            </Link>

            <Link to="/dedicatorias" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">💌</div>
              <div className="font-bold text-gray-800">Dedicatorias</div>
              <div className="text-sm text-gray-600 mt-1">Mensajes para el cumpleañero</div>
            </Link>

            <Link to="/retos" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">🎯</div>
              <div className="font-bold text-gray-800">Retos Express</div>
              <div className="text-sm text-gray-600 mt-1">Desafíos sorpresa</div>
            </Link>

            <Link to="/ranking" className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">📊</div>
              <div className="font-bold text-gray-800">Ranking</div>
              <div className="text-sm text-gray-600 mt-1">Tabla de posiciones</div>
            </Link>

            <Link to="/admin" className="bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg shadow-md p-6 hover:shadow-xl transition text-center">
              <div className="text-4xl mb-2">⚙️</div>
              <div className="font-bold text-white">Admin</div>
              <div className="text-sm text-gray-300 mt-1">Panel de control</div>
            </Link>
          </div>
        </div>

        {/* Top 3 Ranking */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🏅 Top 3</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ranking.slice(0, 3).map((jugador, index) => (
              <div
                key={jugador.id}
                className={`rounded-lg shadow-md p-6 text-center ${
                  index === 0 ? 'bg-yellow-100 border-2 border-yellow-400' :
                  index === 1 ? 'bg-gray-100 border-2 border-gray-400' :
                  'bg-orange-100 border-2 border-orange-400'
                }`}
              >
                <div className="text-4xl mb-2">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                </div>
                <div className="font-bold text-lg text-gray-800">{jugador.nickname || jugador.nombre}</div>
                <div className="text-3xl font-bold text-gray-700 mt-2">{jugador.puntos_totales}</div>
                <div className="text-sm text-gray-600">puntos</div>
              </div>
            ))}
          </div>
        </div>

        {/* Botón de cerrar sesión */}
        <div className="text-center">
          <button
            onClick={logout}
            className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
