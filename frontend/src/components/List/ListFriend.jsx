import { List, Badge } from "antd";
import "./ListFriend.scss";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import UserService from "../../service/UserService";
import { toast } from "react-toastify";
import Message from "../Message/Message";
import socket, { registerUserSocket } from "../../utils/socket/socket";

function ListFriend() {
    const account = useSelector((state) => state.user);
    const [listFriend, setListFriend] = useState([]);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [currentFriend, setCurrentFriend] = useState(null);
    const [unreadMessages, setUnreadMessages] = useState({}); // {friendId: count}

    useEffect(() => {
        fetchListFriend();
    }, []);

    useEffect(() => {
        if (account.id) {
            fetchListFriend(account.id);
            // Register user to socket for notifications
            registerUserSocket(account.id);
        }
    }, [account.id]);

    useEffect(() => {
        // Listen for new message notifications
        socket.on("newMessageNotification", (notification) => {
            console.log("📬 New message notification:", notification);
            
            // Show toast notification
            toast.info(`${notification.senderName}: ${notification.message}`);

            // Update unread count
            setUnreadMessages(prev => ({
                ...prev,
                [notification.senderId]: (prev[notification.senderId] || 0) + 1
            }));

            // Auto-open chat with sender
            const friend = {
                id: notification.senderId,
                name: notification.senderName,
                avatar: notification.senderAvatar
            };
            setCurrentFriend(friend);
            setIsChatOpen(true);
        });

        return () => {
            socket.off("newMessageNotification");
        };
    }, []);

    const fetchListFriend = async () => {
        let res = await UserService.getFriendList(account.id);
        if (res && res.data && res.errCode === 0) {
            setListFriend(res.data);
        } else {
            toast.error(res.message);
        }
    };

    const handleOpenChat = (friend) => {
        setCurrentFriend(friend);
        setIsChatOpen(true);
        // Don't clear unread here - will be cleared when user actually views the chat
    };

    const handleChatViewed = (friendId) => {
        // Clear unread count when user views the chat
        setUnreadMessages(prev => {
            const newUnread = { ...prev };
            delete newUnread[friendId];
            return newUnread;
        });
    };

    return (
        <>
            <List
                dataSource={listFriend.map((item) => ({
                    id: item.id,
                    name: item.fullName,
                    avatar: item.avatar,
                }))}
                renderItem={(item) => (
                    <List.Item
                        onClick={() => handleOpenChat(item)}
                        className="list-items"
                    >
                        <Badge 
                            count={unreadMessages[item.id] || 0} 
                            offset={[-10, 10]}
                            style={{ width: '100%' }}
                        >
                            <div className="wrap-items" style={{ width: '100%' }}>
                                <img
                                    src={`http://localhost:3001${item.avatar}`}
                                    alt={item.name}
                                    style={{
                                        borderRadius: "50%",
                                        margin: "6px 12px 6px 0",
                                        width: "36px",
                                        height: "36px",
                                        maxWidth: "36px",
                                        maxHeight: "36px",
                                    }}
                                />
                                <span>{item.name}</span>
                            </div>
                        </Badge>
                    </List.Item>
                )}
            />

            {currentFriend && isChatOpen && (
                <Message
                    currentFriend={currentFriend}
                    setIsChatOpen={setIsChatOpen}
                    hasUnread={!!unreadMessages[currentFriend.id]}
                    onChatViewed={handleChatViewed}
                />
            )}
        </>
    );
}

export default ListFriend;
