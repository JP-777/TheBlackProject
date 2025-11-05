import { useState } from 'react';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';

const Login = () => {
  const [nombre, setNombre] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!nombre.trim()) {
      setError('Por favor ingresa tu nombre');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/api/usuarios/register`, {
        nombre: nombre.trim(),
        nickname: nickname.trim() || nombre.trim()
      });

      login(response.data);
    } catch (err) {
      setError('Error al registrarte. Intenta de nuevo.');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🎉 Party App</h1>
          <p className="text-gray-600">¡Únete a la fiesta!</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tu Nombre *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ej: Juan Pérez"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Apodo (opcional)
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ej: Juancho"
            />
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-600 hover:to-pink-600 transition duration-200"
          >
            Entrar a la Fiesta 🚀
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Tu nombre será visible para todos los invitados</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
