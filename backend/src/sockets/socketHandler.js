import { Server } from 'socket.io';

let ioInstance = null;

export function initSocket(httpServer, clientUrl) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: clientUrl ? clientUrl.split(',').map((u) => u.trim()) : ['http://localhost:5173'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('joinEventRoom', (eventId) => {
      if (eventId && typeof eventId === 'string') {
        socket.join(`event:${eventId}`);
      }
    });

    socket.on('leaveEventRoom', (eventId) => {
      if (eventId && typeof eventId === 'string') {
        socket.leave(`event:${eventId}`);
      }
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitSeatUpdate({ eventId, title, availableSeats, capacity, action }) {
  if (!ioInstance) return;
  const payload = {
    eventId: eventId.toString(),
    title,
    availableSeats,
    capacity,
    action,
    updatedAt: new Date().toISOString(),
  };
  ioInstance.to(`event:${eventId.toString()}`).emit('event:seatUpdate', payload);
  ioInstance.emit('events:seatUpdated', payload);
}
