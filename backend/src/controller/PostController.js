import PostService from "../services/PostService";

class PostController {
    getAllPostForHomePage = async (req, res) => {
        try {
            let { username } = req.query;
            console.log("🎯 Controller - username from query:", username);
            
            if (!username) {
                return res.status(200).json({ 
                    errCode: 1, 
                    message: "Username is required",
                    data: []
                });
            }
            
            let response = await PostService.getAllPostForHomePage(username);
            console.log("🎯 Controller - Service response:", response);
            
            if (response.errCode !== 0) {
                return res.status(200).json(response);
            }
            
            // Clone dữ liệu để tránh lỗi circular reference
            const postsWithReactionIds = (response?.data || []).map((post) => {
                const postJSON = post.toJSON ? post.toJSON() : post;
                return {
                    ...postJSON,
                    reaction: postJSON.reaction || [],
                };
            });
            
            console.log(`🎯 Controller - Returning ${postsWithReactionIds.length} posts`);
            
            return res.status(200).json({ 
                errCode: 0, 
                data: postsWithReactionIds 
            });
        } catch (error) {
            console.error("❌ getAllPostForHomePage error:", error);
            return res.status(200).json({ 
                errCode: -1, 
                message: error.message,
                data: []
            });
        }
    };

    getAllPostById = async (req, res) => {
        try {
            let { id } = req.query;
            let response = await PostService.getAllPostById(id);
            // Clone dữ liệu để tránh lỗi circular reference
            const postsWithReactionIds = response?.data?.map((post) => ({
                ...post.toJSON(), // Chuyển Sequelize Model về object JSON
                reaction: post.reaction?.map((r) => r.user_id),
            }));
            return res
                .status(200)
                .json({ errCode: 0, data: postsWithReactionIds });
        } catch (error) {
            return res
                .status(200)
                .json({ errCode: -1, message: error.message });
        }
    };

    addNewPost = async (req, res) => {
        try {
            let { user_id, description } = req.body;
            const image = req.file ? `/img/${req.file.filename}` : null;
            let response = await PostService.addNewPost(
                user_id,
                image,
                description
            );

            return res.status(200).json(response);
        } catch (error) {
            return res
                .status(200)
                .json({ errCode: -1, message: error.message });
        }
    };

    addNewComment = async (req, res) => {
        try {
            const { post_id, user_id, content } = req.body;
            const avatarPath = req.file ? `/img/${req.file.filename}` : null;
            let response = await PostService.addNewComment(
                post_id,
                user_id,
                avatarPath,
                content
            );

            return res.status(200).json(response);
        } catch (error) {
            return res
                .status(200)
                .json({ errCode: -1, message: error.message });
        }
    };

    toggleReaction = async (req, res) => {
        try {
            let { user_id, post_id } = req.body;
            let response = await PostService.toggleReaction(user_id, post_id);

            return res.status(200).json(response);
        } catch (error) {
            return res
                .status(200)
                .json({ errCode: -1, message: error.message });
        }
    };

    getCommentsById = async (req, res) => {
        try {
            let { id } = req.query;
            let response = await PostService.getCommentsById(id);

            return res.status(200).json(response);
        } catch (error) {
            return res
                .status(200)
                .json({ errCode: -1, message: error.message });
        }
    };

    updatePost = async (req, res) => {
        try {
            let { id, description } = req.body;
            const image = req.file ? `/img/${req.file.filename}` : null;
            let response = await PostService.updatePost(id, description, image);
            return res.status(200).json(response);
        } catch (error) {
            resolve({ errCode: -1, message: error.message });
        }
    };

    deleteById = async (req, res) => {
        try {
            let { id } = req.query;
            let response = await PostService.deleteById(id);
            return res.status(200).json(response);
        } catch (error) {
            resolve({ errCode: -1, message: error.message });
        }
    };
}

export default new PostController();
