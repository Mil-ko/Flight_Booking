// src/services/socket.js
import io from 'socket.io-client';

const socket = null;

export const connectSocket = () => {
     socket = io('http://localhost:3000');
    return socket;
};

export const getSocket = () => {
    if (!socket) {
        socket = connectSocket();
    }
    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const joinFlightRoom = (flightId) => {
    if (socket) {
        socket.emit('join_flight_room', flightId);
        console.log(`Joined flight_${flightId} room`);
    }
};

export const leaveFlightRoom = (flightId) => {
    if (socket) {
        socket.emit('leave_flight_room', flightId);
        console.log(`Left flight_${flightId} room`);
    }
};