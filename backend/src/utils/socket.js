import UserService from "../services/UserService";
import fs from "fs";
import path from "path";

// Map to store online users: userId -> socketId
const onlineUsers = new Map();

export const ConnectSocket = (io) => {
    io.on("connection", (socket) => {
        console.log("⚡️ A user connected:", socket.id);

        // Register user when they connect
        socket.on("registerUser", (userId) => {
            onlineUsers.set(userId, socket.id);
            console.log(`✅ User ${userId} registered with socket ${socket.id}`);
        });

        socket.on("joinRoom", async ({ id_1, id_2 }) => {
            try {
                let chatRoom = await UserService.getChatRoom(id_1, id_2);
                socket.join(chatRoom.data.id);
                socket.emit("getChatRoom", {
                    roomId: chatRoom.data.id,
                    messages: chatRoom.data,
                });
            } catch (error) {
                socket.emit("error", {
                    message: "Không thể tham gia phòng chat",
                });
            }
        });

        // 🔥 Khi user gửi tin nhắn
        socket.on("sendMessage", async ({ roomId, userId, content, image, recipientId }) => {
            try {
                let imagePath = null;
                // Nếu có ảnh Base64, lưu vào thư mục uploads
                if (image) {
                    const buffer = Buffer.from(image.split(",")[1], "base64");
                    const imageName = `upload_${Date.now()}.png`;
                    const uploadDir = path.join(
                        __dirname,
                        "..",
                        "public/upload"
                    ); // Thư mục chứa ảnh
                    // Đảm bảo thư mục tồn tại trước khi lưu ảnh
                    if (!fs.existsSync(uploadDir)) {
                        fs.mkdirSync(uploadDir, { recursive: true }); // Tạo thư mục nếu chưa có
                    }

                    const uploadPath = path.join(uploadDir, imageName); // Đường dẫn file ảnh
                    fs.writeFileSync(uploadPath, buffer); // Ghi file
                    imagePath = `/upload/${imageName}`; // Đường dẫn ảnh để lưu vào DB
                }
                let newMessage = await UserService.sendMessage(
                    roomId,
                    userId,
                    content,
                    imagePath
                );
                
                // Gửi tin nhắn đến tất cả user trong phòng
                io.to(roomId).emit("receiveMessage", newMessage);

                // Nếu người nhận online, gửi thông báo
                if (recipientId && onlineUsers.has(recipientId)) {
                    const recipientSocketId = onlineUsers.get(recipientId);
                    
                    // Lấy thông tin người gửi
                    const senderInfo = await UserService.searchUserById(userId);
                    
                    io.to(recipientSocketId).emit("newMessageNotification", {
                        senderId: userId,
                        senderName: senderInfo.data?.fullName,
                        senderAvatar: senderInfo.data?.avatar,
                        message: content || "Đã gửi một hình ảnh",
                        roomId: roomId
                    });
                }
            } catch (error) {
                console.error("Error sending message:", error);
                socket.emit("error", { message: "Không thể gửi tin nhắn" });
            }
        });

        socket.on("disconnect", () => {
            // Remove user from online list
            for (const [userId, socketId] of onlineUsers.entries()) {
                if (socketId === socket.id) {
                    onlineUsers.delete(userId);
                    console.log(`🚨 User ${userId} disconnected`);
                    break;
                }
            }
            console.log("🚨 Socket disconnected:", socket.id);
        });
    });
};
