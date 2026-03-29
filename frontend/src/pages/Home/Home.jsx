import { useContext, useEffect } from "react";
import Post from "../../components/Home/Post/Post";
import "./Home.scss";
import CollapsedContext from "../../constants/CollapsedContext/CollapsedContext";
import Header from "../../components/Home/Header/Header";
import PostService from "../../service/PostService";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { toast } from "react-toastify";
import UserService from "../../service/UserService";
import { setUser } from "../../store/redux/actions/userActions";
import { useNavigate } from "react-router";

function HomePage() {
    const collapsed = useContext(CollapsedContext);
    const account = useSelector((state) => state.user);
    const [postList, setPostList] = useState([]);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        getUser();
    }, []);

    useEffect(() => {
        if (account && account.username) {
            console.log("👤 Account username changed, fetching posts for:", account.username);
            fetchPosts(account.username);
        }
    }, [account.username]);

    const getUser = async () => {
        let res = await UserService.getMe();
        console.log("👤 getMe response:", res);
        if (res && res.errCode === 0) {
            console.log("👤 User data from getMe:", res.data);
            console.log("👤 User ID from getMe:", res.data.id);
            
            if (!res.data.id) {
                console.error("❌ CRITICAL: User ID is missing from getMe response!");
                toast.error("Failed to load user data");
                navigate("/login-auth");
                return;
            }
            
            // Fix: Check if Role exists before accessing role_name
            res.data.role = res.data.Role?.role_name || "user";
            console.log("👤 User role:", res.data.role);
            
            dispatch(setUser(res.data));
            console.log("✅ User dispatched to Redux with ID:", res.data.id);
        } else {
            toast.error(res.message);
            navigate("/login-auth");
        }
    };

    const fetchPosts = async (username = account.username) => {
        if (!username) {
            console.warn("⚠️ fetchPosts called without username");
            return;
        }
        
        console.log("🔄 Fetching posts for username:", username);
        let res = await PostService.getAllPosts(username);
        console.log("📥 Posts response:", res);
        console.log("📥 Response errCode:", res?.errCode);
        console.log("📥 Response data:", res?.data);
        
        if (res && res.errCode === 0) {
            const posts = res.data || [];
            console.log("✅ Setting postList with", posts.length, "posts");
            setPostList(posts);
        } else {
            console.error("❌ Fetch posts error:", res?.message || "Unknown error");
            console.error("❌ Full response:", res);
            setPostList([]);
        }
    };
    return (
        <div
            className="wrap-home"
            style={collapsed ? { width: 900 } : { width: 700 }}
        >
            <Header fetchPosts={fetchPosts} />
            <Post postList={postList} fetchPosts={fetchPosts} />
        </div>
    );
}

export default HomePage;
