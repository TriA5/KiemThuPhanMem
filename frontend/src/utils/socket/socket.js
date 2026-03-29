import { io } from "socket.io-client";

const socket = io("http://localhost:3001", {
    transports: ["websocket", "polling"], // Đảm bảo hỗ trợ cả WebSocket & polling
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
});

socket.on("connect", () => {
    console.log("✅ Connected to WebSocket:", socket.id);
});

socket.on("connect_error", (err) => {
    console.error("❌ WebSocket connection error:", err);
});

// Helper function to register user
export const registerUserSocket = (userId) => {
    if (userId) {
        socket.emit("registerUser", userId);
        console.log(`📝 Registered user ${userId} to socket`);
    }
};

export default socket;
