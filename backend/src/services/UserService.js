import db from "../models";
import bcrypt from "bcrypt";
import { raw } from "mysql2";
import { Op, where } from "sequelize";

class UserService {
    salt = bcrypt.genSaltSync(10);

    registerAccount = (user) => {
        return new Promise(async (resolve, reject) => {
            try {
                const passwordEncoded = bcrypt.hashSync(
                    user.password,
                    this.salt
                );
                user.password = passwordEncoded;
                user.role = 1;
                user.fullName = user.username;
                user.gender = 1;
                user.avatar = "/img/default.png";
                user.background = "/img/default.png";
                let res = await db.User.findOne({
                    where: { username: user.username },
                });
                if (res) {
                    resolve({
                        errCode: 1,
                        message: "username already exists!",
                    });
                } else {
                    await db.User.create(user);
                    resolve({ errCode: 0, message: "Create a user succeed!" });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    loginAccount = (username, password) => {
        return new Promise(async (resolve, reject) => {
            try {
                let user = await db.User.findOne({
                    where: { username },
                    attributes: { exclude: ["password"] },
                    include: [
                        {
                            model: db.Gender,
                            as: "genders",
                            attributes: ["gender"],
                        },
                        {
                            model: db.Friendship,
                            as: "friendship_1",
                            where: { status: 2 },
                            attributes: ["user_id_2"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_2",
                                    attributes: { exclude: "password" },
                                },
                            ],
                            required: false,
                        },
                        {
                            model: db.Friendship,
                            as: "friendship_2",
                            where: { status: 2 },
                            attributes: ["user_id_1"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_1",
                                    attributes: { exclude: "password" },
                                },
                            ],
                            required: false,
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                if (user) {
                    let checkPW = await bcrypt.compareSync(
                        password,
                        user.password
                    );
                    if (checkPW) {
                        delete user.password;
                        resolve({
                            errCode: 0,
                            data: user,
                            message: "Login succeed!",
                        });
                    } else {
                        resolve({
                            errCode: 1,
                            message:
                                "Wrong password! please try another password!",
                        });
                    }
                } else {
                    resolve({ errCode: 2, message: "User not found" });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    loginAccountAuth = (username, password) => {
        return new Promise(async (resolve, reject) => {
            try {
                let user = await db.User.findOne({
                    where: { username },
                });
                if (user) {
                    let checkPW = await bcrypt.compareSync(
                        password,
                        user.password
                    );
                    if (checkPW) {
                        resolve({
                            errCode: 0,
                            user_id: user.id,
                            message: "Login succeed!",
                        });
                    } else {
                        resolve({
                            errCode: 1,
                            message:
                                "Wrong password! please try another password!",
                        });
                    }
                } else {
                    resolve({ errCode: 2, message: "User not found" });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    getArrUserId = (username) => {
        return new Promise(async (resolve, reject) => {
            try {
                console.log("🔍 getArrUserId - username:", username);
                
                let user = await db.User.findOne({
                    where: { username },
                    attributes: ["id"],
                });

                if (!user) {
                    console.log("❌ User not found");
                    resolve([]);
                    return;
                }

                console.log("✅ User found - ID:", user.id);

                // Lấy tất cả bạn bè từ friendship_1 (user là user_id_1)
                let friends1 = await db.Friendship.findAll({
                    where: { 
                        user_id_1: user.id,
                        status: 2 
                    },
                    attributes: ["user_id_2"],
                    raw: true,
                });

                // Lấy tất cả bạn bè từ friendship_2 (user là user_id_2)
                let friends2 = await db.Friendship.findAll({
                    where: { 
                        user_id_2: user.id,
                        status: 2 
                    },
                    attributes: ["user_id_1"],
                    raw: true,
                });

                console.log("👥 Friends1:", friends1.length);
                console.log("👥 Friends2:", friends2.length);

                // Tổng hợp danh sách ID - BẮT BUỘC bao gồm user hiện tại
                let arr_id = [user.id]; 
                
                // Thêm ID từ friends1
                friends1.forEach(f => {
                    if (f.user_id_2) arr_id.push(f.user_id_2);
                });
                
                // Thêm ID từ friends2
                friends2.forEach(f => {
                    if (f.user_id_1) arr_id.push(f.user_id_1);
                });

                // Loại bỏ duplicate và null
                const uniqueIds = [...new Set(arr_id.filter(Boolean))];
                console.log("✅ Final user IDs array:", uniqueIds);
                
                // Đảm bảo luôn trả về ít nhất user ID
                if (uniqueIds.length === 0) {
                    console.warn("⚠️ No IDs found, returning user ID only");
                    resolve([user.id]);
                } else {
                    resolve(uniqueIds);
                }
                
            } catch (error) {
                console.error("❌ getArrUserId error:", error);
                resolve([]);
            }
        });
    };

    searchUserByFullName = (fullName) => {
        return new Promise(async (resolve, reject) => {
            try {
                let res = await db.User.findAll({
                    where: {
                        fullName: {
                            [Op.like]: `%${fullName.trim()}%`,
                        },
                    },
                    include: [
                        {
                            model: db.Friendship,
                            as: "friendship_1",
                            where: { status: 2 },
                            attributes: ["id"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_2",
                                    attributes: ["id"],
                                },
                            ],
                            required: false,
                        },
                        {
                            model: db.Friendship,
                            as: "friendship_2",
                            where: { status: 2 },
                            attributes: ["id"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_1",
                                    attributes: ["id"],
                                },
                            ],
                            required: false,
                        },
                    ],
                    attributes: { exclude: ["password"] },
                });
                if (res && res.length > 0) {
                    const friendships = res.map((user) => {
                        // Lấy danh sách bạn bè từ friendship_1 (user_2) và friendship_2 (user_1)
                        const friends = [
                            ...user.friendship_1.map((f) => f.user_2.id),
                            ...user.friendship_2.map((f) => f.user_1.id),
                        ];
                        return {
                            id: user.id,
                            fullName: user.fullName,
                            avatar: user.avatar,
                            friends,
                        };
                    });
                    resolve({
                        errCode: 0,
                        data: friendships,
                    });
                } else {
                    resolve({
                        errCode: 0,
                        message: `Users isn't found!`,
                        data: [],
                    });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    searchUserById = (id) => {
        return new Promise(async (resolve, reject) => {
            try {
                let user = await db.User.findOne({
                    where: { id },
                    attributes: { exclude: ["password"] },
                    include: [
                        {
                            model: db.Gender,
                            as: "genders",
                            attributes: ["gender"],
                        },
                    ],
                    raw: true,
                    nest: true,
                });

                if (user) {
                    resolve({
                        errCode: 0,
                        data: user,
                    });
                } else {
                    resolve({
                        errCode: 1,
                        message: "User not found!",
                    });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    getDetailUser = (id) => {
        return new Promise(async (resolve, reject) => {
            try {
                let res = await db.User.findOne({
                    where: { id },
                    attributes: { exclude: ["password"] },
                    include: [
                        {
                            model: db.Gender,
                            as: "genders",
                            attributes: ["gender"],
                        },
                        {
                            model: db.Friendship,
                            as: "friendship_1",
                            where: { status: 2 },
                            attributes: ["user_id_2"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_2",
                                    attributes: { exclude: "password" },
                                },
                            ],
                            required: false,
                        },
                        {
                            model: db.Friendship,
                            as: "friendship_2",
                            where: { status: 2 },
                            attributes: ["user_id_1"],
                            include: [
                                {
                                    model: db.User,
                                    as: "user_1",
                                    attributes: { exclude: "password" },
                                },
                            ],
                            required: false,
                        },
                        {
                            model: db.Role,
                            attributes: ["role_name"],
                        },
                    ],
                });
                if (res) {
                    let plainUser = res.get({ plain: true });
                    let countFriend = 0;
                    countFriend =
                        (plainUser.friendship_1?.length || 0) +
                        (plainUser.friendship_2?.length || 0);
                    plainUser.countFriend = countFriend;
                    delete plainUser.friendship_1;
                    delete plainUser.friendship_2;
                    resolve({
                        errCode: 0,
                        data: plainUser,
                    });
                } else {
                    resolve({ errCode: 1, message: `User isn't exists!` });
                }
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    addNewFriend = (user_1, user_2) => {
        return new Promise(async (resolve, reject) => {
            try {
                // Check if friendship already exists (either direction)
                let existingFriendship = await db.Friendship.findOne({
                    where: {
                        [Op.or]: [
                            { user_id_1: user_1, user_id_2: user_2 },
                            { user_id_1: user_2, user_id_2: user_1 }
                        ]
                    },
                });

                if (existingFriendship) {
                    if (existingFriendship.status === 1) {
                        return resolve({
                            errCode: 1,
                            message: "Friend request already sent!",
                        });
                    } else if (existingFriendship.status === 2) {
                        return resolve({
                            errCode: 1,
                            message: "Already friends!",
                        });
                    }
                }

                // Create new friend request
                await db.Friendship.create({
                    user_id_1: user_1,
                    user_id_2: user_2,
                    status: 1,
                });

                resolve({
                    errCode: 0,
                    message: "Send a request add friend succeed!",
                });
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    acceptRequestAddFriend = (user_1, user_2) => {
        return new Promise(async (resolve, reject) => {
            try {
                // Find friend request (check both directions)
                let friendship = await db.Friendship.findOne({
                    where: {
                        [Op.or]: [
                            { user_id_1: user_1, user_id_2: user_2, status: 1 },
                            { user_id_1: user_2, user_id_2: user_1, status: 1 }
                        ]
                    },
                });

                if (!friendship) {
                    return resolve({
                        errCode: 1,
                        message: "No friend request found!",
                    });
                }

                friendship.status = 2;
                await friendship.save();
                resolve({
                    errCode: 0,
                    message: "Update status friendship succeed!",
                });
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    rejectRequestAddFriend = (user_1, user_2) => {
        return new Promise(async (resolve, reject) => {
            try {
                // Check both directions for friendship/request
                let friendship = await db.Friendship.findOne({
                    where: {
                        [Op.or]: [
                            { user_id_1: user_1, user_id_2: user_2 },
                            { user_id_1: user_2, user_id_2: user_1 }
                        ]
                    },
                });

                if (!friendship) {
                    return resolve({
                        errCode: 1,
                        message: "No friendship found!",
                    });
                }

                await friendship.destroy();
                resolve({
                    errCode: 0,
                    message: "Delete friendship succeed!",
                });
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    getChatRoom = (user_1, user_2) => {
        return new Promise(async (resolve, reject) => {
            try {
                // First, try find room with swapped order (user_2 - user_1)
                let existingRoom = await db.ChatRoom.findOne({
                    where: { user_1: user_2, user_2: user_1 },
                    attributes: ["id"],
                    include: [
                        {
                            model: db.Message,
                            as: "message",
                        },
                    ],
                });

                // If not found, try the other order (user_1 - user_2)
                if (!existingRoom) {
                    existingRoom = await db.ChatRoom.findOne({
                        where: { user_1: user_1, user_2: user_2 },
                        attributes: ["id"],
                        include: [
                            {
                                model: db.Message,
                                as: "message",
                            },
                        ],
                    });
                }

                if (existingRoom) {
                    return resolve({ errCode: 0, data: existingRoom });
                }

                const newRoom = await db.ChatRoom.create({
                    user_1,
                    user_2,
                });

                resolve({
                    errCode: 0,
                    data: { id: newRoom.id, messages: [] },
                });
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    sendMessage = (room_chat_id, user_id, content, image) => {
        return new Promise(async (resolve, reject) => {
            try {
                const newMessage = await db.Message.create({
                    room_chat_id,
                    user_id,
                    content,
                    image,
                });

                resolve({
                    errCode: 0,
                    message: "Send a message succeed!",
                    data: {
                        id: newMessage.id,
                        room_chat_id: newMessage.room_chat_id,
                        user_id: newMessage.user_id,
                        content: newMessage.content,
                        image: newMessage.image,
                        createdAt: newMessage.createdAt,
                    },
                });
            } catch (error) {
                resolve({ errCode: -1, message: error.message });
            }
        });
    };

    getNotiFyRequest = (id) => {
        return new Promise(async (resolve, reject) => {
            try {
                let res = await db.Friendship.findAll({
                    where: {
                        status: 1,
                        user_id_2: id,
                    },
                    attributes: ["id"],
                    include: [
                        {
                            model: db.User,
                            as: "user_1",
                        },
                    ],
                    required: false,
                });

                if (!res || res.length === 0) {
                    return resolve({
                        errCode: 0,
                        data: [],
                    });
                }
                resolve({
                    errCode: 0,
                    data: res,
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    getFriendList = (id) => {
        return new Promise(async (resolve, reject) => {
            try {
                let friends = await db.Friendship.findAll({
                    where: {
                        status: 2,
                        [Op.or]: [{ user_id_1: id }, { user_id_2: id }],
                    },
                    include: [
                        {
                            model: db.User,
                            as: "user_1",
                            attributes: { exclude: "password" },
                        },
                        {
                            model: db.User,
                            as: "user_2",
                            attributes: { exclude: "password" },
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                let friendList = friends.map((friend) =>
                    +friend.user_1.id === +id ? friend.user_2 : friend.user_1
                );
                if (friendList) {
                    resolve({
                        errCode: 0,
                        data: friendList,
                    });
                }
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    updateProfile = (id, bio, fullName, avatarPath, backgroundPath) => {
        return new Promise(async (resolve, reject) => {
            try {
                let user = await db.User.findOne({
                    where: { id },
                    attributes: { exclude: ["password"] },
                    include: [
                        {
                            model: db.Gender,
                            as: "genders",
                            attributes: ["gender"],
                        },
                        {
                            model: db.Role,
                            attributes: ["role_name"],
                        },
                    ],
                });
                user.bio = bio;
                user.fullName = fullName;
                if (avatarPath) user.avatar = avatarPath;
                if (backgroundPath) user.background = backgroundPath;
                await user.save();
                resolve({
                    errCode: 0,
                    data: user,
                    message: "Profile updated successfully!",
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    // Follow/Unfollow functions
    followUser = (follower_id, following_id) => {
        return new Promise(async (resolve, reject) => {
            try {
                // Check if already following
                const existingFollow = await db.Follower.findOne({
                    where: { follower_id, following_id }
                });

                if (existingFollow) {
                    return resolve({
                        errCode: 1,
                        message: "Already following this user"
                    });
                }

                // Create follow relationship
                await db.Follower.create({ follower_id, following_id });

                resolve({
                    errCode: 0,
                    message: "Followed successfully!"
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    unfollowUser = (follower_id, following_id) => {
        return new Promise(async (resolve, reject) => {
            try {
                const follow = await db.Follower.findOne({
                    where: { follower_id, following_id }
                });

                if (!follow) {
                    return resolve({
                        errCode: 1,
                        message: "Not following this user"
                    });
                }

                await follow.destroy();

                resolve({
                    errCode: 0,
                    message: "Unfollowed successfully!"
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    checkFollowStatus = (follower_id, following_id) => {
        return new Promise(async (resolve, reject) => {
            try {
                const follow = await db.Follower.findOne({
                    where: { follower_id, following_id }
                });

                const friendship = await db.Friendship.findOne({
                    where: {
                        [Op.or]: [
                            { user_id_1: follower_id, user_id_2: following_id, status: 2 },
                            { user_id_1: following_id, user_id_2: follower_id, status: 2 }
                        ]
                    }
                });

                const pendingRequest = await db.Friendship.findOne({
                    where: {
                        [Op.or]: [
                            { user_id_1: follower_id, user_id_2: following_id, status: 1 },
                            { user_id_1: following_id, user_id_2: follower_id, status: 1 }
                        ]
                    }
                });

                resolve({
                    errCode: 0,
                    data: {
                        isFollowing: !!follow,
                        isFriend: !!friendship,
                        requestPending: !!pendingRequest
                    }
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    getFollowerCount = (user_id) => {
        return new Promise(async (resolve, reject) => {
            try {
                const count = await db.Follower.count({
                    where: { following_id: user_id }
                });

                resolve({
                    errCode: 0,
                    data: count
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };

    getFollowingCount = (user_id) => {
        return new Promise(async (resolve, reject) => {
            try {
                const count = await db.Follower.count({
                    where: { follower_id: user_id }
                });

                resolve({
                    errCode: 0,
                    data: count
                });
            } catch (error) {
                reject({ errCode: -1, message: error.message });
            }
        });
    };
}

export default new UserService();
