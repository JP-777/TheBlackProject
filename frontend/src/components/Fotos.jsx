import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from '../AuthContext';
import { useSocket } from '../useSocket';

const Fotos = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [fotos, setFotos] = useState([]);
  const [rondaActual, setRondaActual] = useState(1);
  const [archivo, setArchivo] = useState(null);
  const [descripcion, setDescripcion] = useState('');
  const [yaVoto, setYaVoto] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    cargarRondaActual();
  }, []);

  useEffect(() => {
    if (rondaActual) {
      cargarFotos();
    }
  }, [rondaActual]);

  useEffect(() => {
    if (socket) {
      socket.on('nueva_foto', (foto) => {
        if (foto.ronda === rondaActual) {
          setFotos(prev => [...prev, foto]);
        }
      });

      socket.on('voto_foto', ({ foto_id, votos }) => {
        setFotos(prev => prev.map(f => 
          f.id === foto_id ? { ...f, votos } : f
        ).sort((a, b) => b.votos - a.votos));
      });
    }

    return () => {
      if (socket) {
        socket.off('nueva_foto');
        socket.off('voto_foto');
      }
    };
  }, [socket, rondaActual]);

  const cargarRondaActual = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/fotos/config/ronda-actual`);
      setRondaActual(response.data.ronda);
    } catch (error) {
      console.error('Error al cargar ronda actual:', error);
    }
  };

  const cargarFotos = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/fotos/ronda/${rondaActual}`);
      setFotos(response.data);
      
      // Verificar si ya votó
      const yaVotoUsuario = response.data.some(foto => 
        foto.votos > 0 && foto.usuario_id !== user.id
      );
      setYaVoto(yaVotoUsuario);
    } catch (error) {
      console.error('Error al cargar fotos:', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no debe superar 5MB');
        return;
      }
      setArchivo(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!archivo) {
      alert('Por favor selecciona una imagen');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('imagen', archivo);
    formData.append('usuario_id', user.id);
    formData.append('descripcion', descripcion);

    try {
      await axios.post(`${API_URL}/api/fotos/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setArchivo(null);
      setDescripcion('');
      alert('¡Foto subida exitosamente!');
    } catch (error) {
      console.error('Error al subir foto:', error);
      alert('Error al subir la foto');
    } finally {
      setUploading(false);
    }
  };

  const votar = async (foto_id) => {
    try {
      await axios.post(`${API_URL}/api/fotos/${foto_id}/votar`, {
        usuario_id: user.id
      });
      setYaVoto(true);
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
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="text-white hover:underline mb-2 inline-block">← Volver</Link>
          <h1 className="text-3xl font-bold">📸 Concurso de Fotos</h1>
          <p className="text-sm opacity-90">Ronda {rondaActual} • Votos cada 30 minutos</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Subir foto */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Subir tu Foto</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecciona una imagen
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
              {archivo && (
                <div className="mt-2 text-sm text-green-600">
                  ✓ {archivo.name}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción (opcional)
              </label>
              <input
                type="text"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Ej: ¡Momento épico!"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !archivo}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-600 hover:to-pink-600 transition disabled:opacity-50"
            >
              {uploading ? 'Subiendo...' : 'Subir Foto 📤'}
            </button>
          </form>
        </div>

        {/* Galería de fotos */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Fotos de la Ronda {rondaActual}
          </h2>
          
          {fotos.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Aún no hay fotos en esta ronda. ¡Sé el primero en subir una!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fotos.map((foto) => (
                <div key={foto.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <img
                    src={`${API_URL}${foto.url_imagen}`}
                    alt={foto.descripcion}
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-4">
                    <div className="font-bold text-gray-800 mb-1">
                      {foto.nickname || foto.nombre}
                    </div>
                    {foto.descripcion && (
                      <p className="text-sm text-gray-600 mb-3">{foto.descripcion}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold text-purple-600">
                        ❤️ {foto.votos} votos
                      </div>
                      {foto.usuario_id !== user.id && !yaVoto && (
                        <button
                          onClick={() => votar(foto.id)}
                          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition text-sm"
                        >
                          Votar
                        </button>
                      )}
                      {foto.usuario_id === user.id && (
                        <span className="text-sm text-gray-500">Tu foto</span>
                      )}
                      {yaVoto && foto.usuario_id !== user.id && (
                        <span className="text-sm text-gray-500">Ya votaste</span>
                      )}
                    </div>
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

export default Fotos;
