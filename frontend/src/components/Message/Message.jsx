import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import UserService from "../../service/UserService";
import { Avatar, Button, Input, Tooltip, Modal } from "antd";
import socket from "../../utils/socket/socket";
import {
    SendOutlined,
    CloseOutlined,
    PictureOutlined,
} from "@ant-design/icons";
import "./Message.scss";
import { getBase64 } from "../../utils/image/image";

function Message({ currentFriend, setIsChatOpen, hasUnread = false, onChatViewed }) {
    const account = useSelector((state) => state.user);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [roomChatId, setRoomChatId] = useState("");
    const [messages, setMessages] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false); // State for Modal visibility
    const [modalImage, setModalImage] = useState(null); // State for the image to display in Modal
    const [inputKey, setInputKey] = useState(0);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const chatMessagesRef = useRef(null);
    const newMessageRef = useRef("");
    const inputRef = useRef(null);
    const [isViewed, setIsViewed] = useState(false);

    // Kết nối đến phòng chat khi component mount
    useEffect(() => {
        socket.emit("joinRoom", { id_1: account.id, id_2: currentFriend.id });

        // 🟢 Nhận dữ liệu phòng chat từ server
        socket.on("getChatRoom", ({ roomId, messages }) => {
            setRoomChatId(roomId);
            setMessages(messages.message);
        });

        socket.on("receiveMessage", (message) => {
            setMessages((prevMessages) => [...prevMessages, message.data]);
        });

        // Cleanup event khi rời phòng
        return () => {
            socket.off("getChatRoom");
            socket.off("receiveMessage");
        };
    }, [currentFriend]);

    // useEffect(() => {
    //      fetchMessages();
    // }, [currentFriend]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Handle click inside chat to mark as viewed
    const handleChatClick = () => {
        if (hasUnread && !isViewed) {
            setIsViewed(true);
            if (onChatViewed) {
                onChatViewed(currentFriend.id);
            }
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSendMessage();
        }
        if (e.key === "Escape") {
            handleCloseChat();
        }
    };

    const handleCloseChat = () => {
        // Don't mark as viewed when closing - only when user interacts
        setIsChatOpen(false);
    };

    const handleImageSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // const fetchMessages = async () => {
    //     try {
    //         let res = await UserService.getMessages(
    //             account.id,
    //             currentFriend.id
    //         );
    //         if (res && res.data && res.errCode === 0) {
    //             setRoomChatId(res.data.id);
    //             setMessages(res.data.message);
    //         } else {
    //             toast.error(res.message || "Không thể tải tin nhắn");
    //         }
    //     } catch (error) {
    //         console.error("Lỗi khi tải tin nhắn:", error);
    //         toast.error("Có lỗi xảy ra khi tải tin nhắn");
    //     }
    // };

    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    const handleSendMessage = async () => {
        if (newMessageRef.current.trim() === "" && !selectedImage) {
            toast.error("Tin nhắn không được bỏ trống");
            return;
        }

        if (newMessageRef.current.length > 500) {
            toast.error("Tin nhắn không được vượt quá 500 ký tự");
            return;
        }

        try {
            // Mark as viewed when user sends a message
            if (hasUnread && !isViewed) {
                setIsViewed(true);
                if (onChatViewed) {
                    onChatViewed(currentFriend.id);
                }
            }

            // let res = await UserService.sendMessage(
            //     roomChatId,
            //     account.id,
            //     newMessageRef.current,
            //     selectedImage
            // );
            let base64 = selectedImage ? await getBase64(selectedImage) : "";
            socket.emit("sendMessage", {
                roomId: roomChatId,
                userId: account.id,
                content: newMessageRef.current,
                image: base64,
                recipientId: currentFriend.id, // Add recipient ID for notification
            });
            newMessageRef.current = "";
            setInputKey((prev) => prev + 1);

            setTimeout(() => {
                if (inputRef.current) {
                    inputRef.current.focus();
                }
            }, 1);

            setSelectedImage(null);
            setImagePreview(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            // fetchMessages();
            // if (res && res.errCode === 0) {
            // } else {
            //     toast.error(res.message || "Không thể gửi tin nhắn");
            // }
        } catch (error) {
            console.error("Lỗi khi gửi tin nhắn:", error);
        }
    };

    const groupMessages = () => {
        const grouped = [];
        let currentGroup = null;

        messages?.forEach((msg) => {
            if (!currentGroup || currentGroup.user_id !== msg.user_id) {
                currentGroup = {
                    user_id: msg.user_id,
                    messages: [msg],
                    timestamp: new Date(msg.createdAt || msg.updatedAt),
                };
                grouped.push(currentGroup);
            } else {
                currentGroup.messages.push(msg);
                currentGroup.timestamp = new Date(
                    msg.createdAt || msg.updatedAt
                );
            }
        });

        return grouped;
    };

    const groupedMessages = useMemo(() => groupMessages(), [messages]);

    const handleImageClick = (imageUrl) => {
        setModalImage(imageUrl);
        setIsModalVisible(true);
    };

    const handleModalClose = () => {
        setIsModalVisible(false);
        setModalImage(null);
    };

    return (
        <div 
            className={`chat-popup ${hasUnread && !isViewed ? 'chat-unread' : ''}`}
            onClick={handleChatClick}
        >
            <div className={`chat-header ${hasUnread && !isViewed ? 'header-unread' : ''}`}>
                <div className="header-info">
                    <Avatar
                        src={`http://localhost:3001${currentFriend.avatar}`}
                        size={32}
                    />
                    <span className="friend-name">{currentFriend.name}</span>
                </div>
                <Button
                    type="text"
                    icon={<CloseOutlined />}
                    onClick={handleCloseChat}
                    className="close-button"
                />
            </div>

            <div className="chat-messages" ref={chatMessagesRef}>
                {groupedMessages?.map((group, index) => (
                    <div
                        key={index}
                        className={`message-group ${
                            group.user_id === account.id ? "sent" : "received"
                        }`}
                    >
                        {group.user_id !== account.id && (
                            <Avatar
                                src={`http://localhost:3001${currentFriend.avatar}`}
                                size={36}
                                className="message-avatar"
                            />
                        )}
                        <div className="message-bubble-container">
                            {group.messages.map((msg) => {
                                return (
                                    <div
                                        key={msg.id}
                                        className="message-bubble"
                                    >
                                        {msg.image && (
                                            <div
                                                className="message-image"
                                                onClick={() =>
                                                    handleImageClick(
                                                        `http://localhost:3001${msg.image}`
                                                    )
                                                }
                                                style={{ cursor: "pointer" }}
                                            >
                                                <img
                                                    src={`http://localhost:3001${msg.image}`}
                                                    alt="Sent"
                                                    className="message-image-content"
                                                    onLoad={scrollToBottom}
                                                />
                                            </div>
                                        )}
                                        {msg.content && (
                                            <Tooltip
                                                title={new Date(
                                                    msg.createdAt
                                                ).toLocaleString()}
                                            >
                                                <div
                                                    className="message-content"
                                                    style={{
                                                        whiteSpace: "pre",
                                                    }}
                                                >
                                                    {msg.content}
                                                </div>
                                            </Tooltip>
                                        )}
                                    </div>
                                );
                            })}
                            <div className="message-time">
                                {group.timestamp.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </div>
                        </div>
                        {/* {group.user_id === account.id && (
                            <Avatar
                                src={`http://localhost:3001${
                                    account.avatar ||
                                    "/images/default-avatar.png"
                                }`}
                                size={36}
                                className="message-avatar"
                            />
                        )} */}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-container">
                {imagePreview && (
                    <div className="image-preview">
                        <img src={imagePreview} alt="Preview" />
                        <Button
                            type="text"
                            icon={<CloseOutlined />}
                            onClick={handleRemoveImage}
                            className="remove-image"
                        />
                    </div>
                )}
                <div className="chat-input">
                    <input
                        id="upload-image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        style={{ display: "none" }}
                        ref={fileInputRef}
                    />
                    <Button
                        type="text"
                        icon={<PictureOutlined />}
                        onClick={() => fileInputRef.current?.click()}
                        className="image-button"
                    />
                    <Input
                        id="input-value-message"
                        key={inputKey}
                        ref={inputRef}
                        placeholder="Aa"
                        defaultValue=""
                        onChange={(e) => {
                            newMessageRef.current = e.target.value;
                        }}
                        onKeyDown={handleKeyPress}
                    />
                    <Button
                        type="primary"
                        shape="circle"
                        icon={<SendOutlined />}
                        onClick={handleSendMessage}
                    />
                </div>
            </div>

            <Modal
                open={isModalVisible}
                footer={null}
                onCancel={handleModalClose}
                centered
            >
                <img src={modalImage} alt="Preview" style={{ width: "100%" }} />
            </Modal>
        </div>
    );
}

export default Message;
