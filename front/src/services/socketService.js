import { io } from 'socket.io-client';
let socket = null;

// Initialize a singleton Socket.IO client
export const initSocket = () => {
  if (!socket) {
    socket = io(process.env.REACT_APP_WS_URL || 'http://localhost:5000', {
      transports: ['websocket'],
    });
  }
  return socket;
};

// Get existing socket or initialize one
export const getSocket = () => {
  return socket || initSocket();
};

// Helper to join a room with role metadata
export const joinRoom = (id, role = 'user') => {
  if (!id) return;
  const s = getSocket();
  s.emit('join', { id, role });
};
