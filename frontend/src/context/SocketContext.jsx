import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastSeatUpdate, setLastSeatUpdate] = useState(null);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined;
    const s = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => setIsConnected(true));
    s.on('disconnect', () => setIsConnected(false));

    const handleSeat = (payload) => {
      setLastSeatUpdate(payload);
    };

    s.on('events:seatUpdated', handleSeat);
    s.on('event:seatUpdate', handleSeat);

    setSocket(s);

    return () => {
      s.off('events:seatUpdated', handleSeat);
      s.off('event:seatUpdate', handleSeat);
      s.disconnect();
    };
  }, []);

  const joinEventRoom = useCallback(
    (eventId) => {
      if (socket && eventId) {
        socket.emit('joinEventRoom', eventId);
      }
    },
    [socket]
  );

  const leaveEventRoom = useCallback(
    (eventId) => {
      if (socket && eventId) {
        socket.emit('leaveEventRoom', eventId);
      }
    },
    [socket]
  );

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        lastSeatUpdate,
        joinEventRoom,
        leaveEventRoom,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used inside a SocketProvider');
  }
  return ctx;
}
