import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Layout, Input, Avatar, Badge, Empty, Spin } from "antd";
import { SearchOutlined, SendOutlined, PictureOutlined, SmileOutlined } from "@ant-design/icons";
import UserService from "../../service/UserService";
import socket from "../../utils/socket/socket";
import "./Messages.scss";
import { toast } from "react-toastify";

const { Sider, Content } = Layout;

function MessagesPage() {
    const account = useSelector((state) => state.user);
    const [friends, setFriends] = useState([]);
    const [filteredFriends, setFilteredFriends] = useState([]);
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchValue, setSearchValue] = useState("");
    const [loading, setLoading] = useState(true);
    const [roomChatId, setRoomChatId] = useState("");

    useEffect(() => {
        fetchFriends();
    }, []);

    useEffect(() => {
        if (selectedFriend) {
            socket.emit("joinRoom", { id_1: account.id, id_2: selectedFriend.id });

            socket.on("getChatRoom", ({ roomId, messages }) => {
                setRoomChatId(roomId);
                setMessages(messages.message || []);
            });

            socket.on("receiveMessage", (message) => {
                setMessages((prev) => [...prev, message.data]);
            });

            return () => {
                socket.off("getChatRoom");
                socket.off("receiveMessage");
            };
        }
    }, [selectedFriend]);

    const fetchFriends = async () => {
        try {
            setLoading(true);
            const res = await UserService.getFriendList(account.id);  
            if (res && res.errCode === 0) {
                setFriends(res.data);
                setFilteredFriends(res.data);
            }
        } catch (error) {
            toast.error("Không thể tải danh sách bạn bè");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setSearchValue(value);
        const filtered = friends.filter((friend) =>
            friend.fullName.toLowerCase().includes(value)
        );
        setFilteredFriends(filtered);
    };

    const handleSelectFriend = (friend) => {
        setSelectedFriend(friend);
    };

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;

        const messageData = {
            roomChatId,
            user_send_id: account.id,
            user_receive_id: selectedFriend.id,
            content: newMessage,
            img: null,
        };

        // Optimistic update - hiển thị tin nhắn ngay lập tức
        const tempMessage = {
            user_send_id: account.id,
            user_receive_id: selectedFriend.id,
            content: newMessage,
            img: null,
            createdAt: new Date().toISOString()
        };
        setMessages((prev) => [...prev, tempMessage]);

        socket.emit("sendMessage", messageData);
        setNewMessage("");
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <Layout className="messages-page">
            {/* Sidebar - Danh sách bạn bè */}
            <Sider width={350} className="messages-sidebar" theme="light">
                <div className="messages-sidebar-header">
                    <h2>Messages</h2>
                    <Input
                        placeholder="Tìm kiếm trong tin nhắn"
                        prefix={<SearchOutlined />}
                        value={searchValue}
                        onChange={handleSearch}
                        className="search-input"
                    />
                </div>

                <div className="friends-list">
                    {loading ? (
                        <div className="loading-container">
                            <Spin size="large" />
                        </div>
                    ) : filteredFriends.length === 0 ? (
                        <Empty description="Không có bạn bè nào" />
                    ) : (
                        filteredFriends.map((friend) => (
                            <div
                                key={friend.id}
                                className={`friend-item ${
                                    selectedFriend?.id === friend.id ? "active" : ""
                                }`}
                                onClick={() => handleSelectFriend(friend)}
                            >
                                <Badge dot status="success" offset={[-5, 35]}>
                                    <Avatar
                                        size={50}
                                        src={friend.avatar}
                                        className="friend-avatar"
                                    >
                                        {friend.fullName?.charAt(0).toUpperCase()}
                                    </Avatar>
                                </Badge>
                                <div className="friend-info">
                                    <h4>{friend.fullName}</h4>
                                    <p className="last-message">Nhấn để xem tin nhắn</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Sider>

            {/* Content - Khung chat */}
            <Content className="messages-content">
                {selectedFriend ? (
                    <>
                        {/* Header chat */}
                        <div className="chat-header">
                            <div className="chat-header-info">
                                <Avatar size={40} src={selectedFriend.avatar}>
                                    {selectedFriend.fullName?.charAt(0).toUpperCase()}
                                </Avatar>
                                <div className="chat-user-info">
                                    <h3>{selectedFriend.fullName}</h3>
                                    <span className="status">Đang hoạt động</span>
                                </div>
                            </div>
                        </div>

                        {/* Messages area */}
                        <div className="chat-messages">
                            {messages.length === 0 ? (
                                <div className="no-messages">
                                    <Avatar size={80} src={selectedFriend.avatar}>
                                        {selectedFriend.fullName?.charAt(0).toUpperCase()}
                                    </Avatar>
                                    <h3>{selectedFriend.fullName}</h3>
                                    <p>Bắt đầu cuộc trò chuyện của bạn</p>
                                </div>
                            ) : (
                                messages.map((msg, index) => (
                                    <div
                                        key={index}
                                        className={`message ${
                                            msg.user_send_id === account.id
                                                ? "message-sent"
                                                : "message-received"
                                        }`}
                                    >
                                        {msg.user_send_id !== account.id && (
                                            <Avatar size={32} src={selectedFriend.avatar}>
                                                {selectedFriend.fullName?.charAt(0).toUpperCase()}
                                            </Avatar>
                                        )}
                                        <div className="message-content">
                                            {msg.img && (
                                                <img
                                                    src={`http://localhost:3001/img/${msg.img}`}
                                                    alt="message"
                                                    className="message-image"
                                                />
                                            )}
                                            {msg.content && <p>{msg.content}</p>}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Input area */}
                        <div className="chat-input-area">
                            <Input.TextArea
                                placeholder="Aa"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                autoSize={{ minRows: 1, maxRows: 4 }}
                                className="chat-input"
                            />
                            <div className="chat-actions">
                                <PictureOutlined className="action-icon" />
                                <SmileOutlined className="action-icon" />
                                <SendOutlined
                                    className="send-icon"
                                    onClick={handleSendMessage}
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <Empty
                            description="Chọn một cuộc trò chuyện để bắt đầu"
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                    </div>
                )}
            </Content>
        </Layout>
    );
}

export default MessagesPage;
