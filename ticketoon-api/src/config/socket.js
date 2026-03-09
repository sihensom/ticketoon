const { Server } = require('socket.io');
const monitor = require('../utils/monitor');

let io;

function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });

    io.on('connection', (socket) => {
        monitor.recordSocket(1);

        // Join a showtime room for real-time seat updates
        socket.on('join:showtime', (showtimeId) => {
            const room = `showtime:${showtimeId}`;
            socket.join(room);
        });

        // Leave a showtime room
        socket.on('leave:showtime', (showtimeId) => {
            const room = `showtime:${showtimeId}`;
            socket.leave(room);
        });

        // Join a user room for payment notifications
        socket.on('join:user', (userId) => {
            const room = `user:${userId}`;
            socket.join(room);
        });

        // Leave a user room
        socket.on('leave:user', (userId) => {
            const room = `user:${userId}`;
            socket.leave(room);
        });

        socket.on('disconnect', () => {
            monitor.recordSocket(-1);
        });
    });

    return io;
}

function getIO() {
    if (!io) {
        throw new Error('Socket.IO not initialized');
    }
    return io;
}

// Broadcast seat updates to a showtime room
function broadcastSeatUpdate(showtimeId, seats) {
    if (io) {
        io.to(`showtime:${showtimeId}`).emit('seats:updated', {
            showtime_id: showtimeId,
            seats,
            timestamp: new Date().toISOString(),
        });
    }
}

// Broadcast payment notification to a user
function broadcastPaymentNotification(userId, notification) {
    if (io) {
        io.to(`user:${userId}`).emit('payment:notification', {
            ...notification,
            timestamp: new Date().toISOString(),
        });
    }
}

module.exports = { initSocket, getIO, broadcastSeatUpdate, broadcastPaymentNotification };
