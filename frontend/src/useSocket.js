import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import API_URL from './config';

let socket = null;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!socket) {
      socket = io(API_URL);

      socket.on('connect', () => {
        setIsConnected(true);
        console.log('Conectado al servidor');
      });

      socket.on('disconnect', () => {
        setIsConnected(false);
        console.log('Desconectado del servidor');
      });
    }

    return () => {
      // No desconectar al desmontar, mantener la conexión activa
    };
  }, []);

  return { socket, isConnected };
};

export const getSocket = () => socket;
