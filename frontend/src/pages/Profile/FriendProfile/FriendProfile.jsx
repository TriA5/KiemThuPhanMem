import React, { useEffect, useState, useContext } from "react";
import {
    Card,
    Avatar,
    Typography,
    Divider,
    Button,
    Space,
    Tabs,
    List,
    Image,
} from "antd";
import {
    UserAddOutlined,
    UserDeleteOutlined,
    MessageOutlined,
    FileTextOutlined,
    PictureOutlined,
    VideoCameraOutlined,
} from "@ant-design/icons";
import { useParams } from "react-router";
import UserService from "../../../service/UserService";
import PostService from "../../../service/PostService";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import "../Profile.scss";
import CollapsedContext from "../../../constants/CollapsedContext/CollapsedContext";
import LikeButton from "../../../components/Button/LikeButton/LikeButton";
import Comment from "../../../components/Home/Post/Comment/Comment";

const { Title, Text, Paragraph } = Typography;

const FriendProfile = () => {
    const [userData, setUserData] = useState({});
    const [postList, setPostList] = useState([]);
    const [isFriend, setIsFriend] = useState(false);
    const [friendRequestSent, setFriendRequestSent] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followerCount, setFollowerCount] = useState(0);
    const [activeComment, setActiveComment] = useState(null);
    const params = useParams();
    const account = useSelector((state) => state.user);
    const collapsed = useContext(CollapsedContext);

    useEffect(() => {
        fetchUser();
        fetchPosts();
        checkStatus();
        fetchFollowerCount();
    }, [params.id]);

    const fetchUser = async () => {
        let res = await UserService.getDetailUser(params.id);
        if (res && res.errCode === 0) {
            setUserData(res.data);
        } else {
            console.log(res.message);
        }
    };

    const fetchPosts = async () => {
        let res = await PostService.getAllPostsForProfile(params.id);
        if (res && res.errCode === 0) {
            setPostList(res.data);
        }
    };

    const checkStatus = async () => {
        const res = await UserService.checkFollowStatus(account.id, params.id);
        if (res && res.errCode === 0) {
            setIsFollowing(res.data.isFollowing);
            setIsFriend(res.data.isFriend);
            setFriendRequestSent(res.data.requestPending);
        }
    };

    const fetchFollowerCount = async () => {
        const res = await UserService.getFollowerCount(params.id);
        if (res && res.errCode === 0) {
            setFollowerCount(res.data);
        }
    };

    const handleAddFriend = async () => {
        // Khi gửi lời mời kết bạn → tự động follow
        const friendRes = await UserService.addNewFriend(account.id, params.id);
        if (friendRes && friendRes.errCode === 0) {
            // Auto follow when sending friend request
            const followRes = await UserService.followUser(account.id, params.id);
            toast.success("Friend request sent and followed!");
            setFriendRequestSent(true);
            setIsFollowing(true);
            fetchFollowerCount();
        } else {
            toast.error(friendRes.message || "Failed to send friend request");
        }
    };

    const handleUnfriend = async () => {
        const res = await UserService.rejectRequestAddFriend(account.id, params.id);
        if (res && res.errCode === 0) {
            toast.success("Unfriended successfully!");
            setIsFriend(false);
            // Khi unfriend, vẫn giữ follow
        } else {
            toast.error(res.message || "Failed to unfriend");
        }
    };

    const handleToggleFollow = async () => {
        if (isFollowing) {
            // Unfollow
            const res = await UserService.unfollowUser(account.id, params.id);
            if (res && res.errCode === 0) {
                toast.success("Unfollowed!");
                setIsFollowing(false);
                fetchFollowerCount();
            }
        } else {
            // Follow
            const res = await UserService.followUser(account.id, params.id);
            if (res && res.errCode === 0) {
                toast.success("Followed!");
                setIsFollowing(true);
                fetchFollowerCount();
            }
        }
    };

    const handleToggleComment = (postId) => {
        setActiveComment(activeComment === postId ? null : postId);
    };

    return (
        <div
            className="profile-container"
            style={{
                maxWidth: collapsed ? '900px' : '700px',
                margin: '0 auto'
            }}
        >
            {/* Cover Photo & Profile Section */}
            <div className="cover-photo">
                <Image
                    src={
                        userData.background
                            ? `http://localhost:3001${userData.background}`
                            : `http://localhost:3001${userData.avatar}`
                    }
                    alt="Cover"
                    className="cover-image"
                    preview={true}
                    width="100%"
                    height="100%"
                />
                <div className="profile-header">
                    <Avatar
                        size={180}
                        src={
                            userData.avatar
                                ? `http://localhost:3001${userData.avatar}`
                                : `http://localhost:3001/images/default-avatar.png`
                        }
                        className="profile-avatar"
                        style={{ objectFit: "contain" }}
                        width="100%"
                        height="100%"
                    />
                    <div className="profile-actions">
                        {!isFriend && !friendRequestSent && (
                            <Button
                                type="primary"
                                icon={<UserAddOutlined />}
                                onClick={handleAddFriend}
                            >
                                Add Friend
                            </Button>
                        )}
                        {friendRequestSent && !isFriend && (
                            <Button disabled>
                                Request Sent
                            </Button>
                        )}
                        {isFriend && (
                            <Button
                                icon={<UserDeleteOutlined />}
                                onClick={handleUnfriend}
                            >
                                Friends
                            </Button>
                        )}
                        <Button
                            type={isFollowing ? "default" : "primary"}
                            onClick={handleToggleFollow}
                        >
                            {isFollowing ? "Following" : "Follow"}
                        </Button>
                        <Button icon={<MessageOutlined />}>
                            Message
                        </Button>
                    </div>
                </div>
            </div>

            {/* Profile Info */}
            <div className="profile-info">
                <Title level={2}>
                    {userData.fullName}
                </Title>
                <Text type="secondary">
                    {userData.bio || "No bio yet"}
                </Text>
                <div className="profile-stats">
                    <div className="stat-item">
                        <Text strong>{postList.length}</Text>
                        <Text type="secondary">Posts</Text>
                    </div>
                    <Divider type="vertical" style={{ height: '40px', margin: '0 20px' }} />
                    <div className="stat-item">
                        <Text strong>{followerCount}</Text>
                        <Text type="secondary">Followers</Text>
                    </div>
                    <Divider type="vertical" style={{ height: '40px', margin: '0 20px' }} />
                    <div className="stat-item">
                        <Text strong>{userData.countFriend || 0}</Text>
                        <Text type="secondary">Friends</Text>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="profile-content">
                <Tabs
                    defaultActiveKey="postList"
                    items={[
                        {
                            key: "postList",
                            label: (
                                <span>
                                    <FileTextOutlined /> Posts
                                </span>
                            ),
                            children: (
                                <List
                                    itemLayout="vertical"
                                    dataSource={postList}
                                    renderItem={(post) => (
                                        <Card
                                            className="post-card"
                                            key={post.id}
                                        >
                                            <div className="post-header">
                                                <Space style={{ flex: 1 }}>
                                                    <Avatar
                                                        src={`http://localhost:3001${userData.avatar}`}
                                                    />
                                                    <div>
                                                        <Text strong>
                                                            {userData.fullName}
                                                        </Text>
                                                        <br />
                                                        <Text type="secondary">
                                                            {post.date}
                                                        </Text>
                                                    </div>
                                                </Space>
                                            </div>
                                            <Paragraph className="post-content">
                                                {post.description}
                                            </Paragraph>
                                            {post.image && (
                                                <Image
                                                    src={`http://localhost:3001${post.image}`}
                                                    alt="Post"
                                                    className="post-image"
                                                />
                                            )}
                                            <div className="post-actions">
                                                <LikeButton
                                                    postId={post.id}
                                                    initialLikes={
                                                        post?.reaction?.length || 0
                                                    }
                                                    isLiked={post?.reaction?.includes(
                                                        account.id
                                                    )}
                                                />
                                                <Button
                                                    type="text"
                                                    icon={<MessageOutlined />}
                                                    onClick={() =>
                                                        handleToggleComment(
                                                            post.id
                                                        )
                                                    }
                                                >
                                                    Comment
                                                </Button>
                                            </div>

                                            <Divider />
                                            {activeComment === post.id && (
                                                <Comment postId={post.id} />
                                            )}
                                        </Card>
                                    )}
                                />
                            ),
                        },
                        {
                            key: "photos",
                            label: (
                                <span>
                                    <PictureOutlined /> Photos
                                </span>
                            ),
                            children: <div>Photos coming soon...</div>,
                        },
                        {
                            key: "videos",
                            label: (
                                <span>
                                    <VideoCameraOutlined /> Videos
                                </span>
                            ),
                            children: "Videos content",
                        },
                    ]}
                />
            </div>
        </div>
    );
};

export default FriendProfile;
