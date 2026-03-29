import { Layout } from "antd";
import { Input } from "antd";
import "./MainLayout.scss";
import ListFriend from "../List/ListFriend";
import MenuLeftHome from "../Menu-Left-Home/MenuLeftHome";
import { Outlet, useNavigate } from "react-router";
import { useEffect, useState, useRef } from "react";
import CollapsedContext from "../../constants/CollapsedContext/CollapsedContext";
import { useSelector } from "react-redux";
import { useDebounce } from "../../hooks";
import UserService from "../../service/UserService";
import { SearchOutlined, PlusCircleFilled } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { logout } from "../../store/redux/actions/userActions";
import { Dropdown } from "antd";
import { toast } from "react-toastify";

const { Header, Content, Sider } = Layout;

const MainLayout = () => {
    const account = useSelector((state) => state.user);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const searchRef = useRef(null);

    const [collapsed, setCollapsed] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [searchResult, setSearchResult] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const debounce = useDebounce(searchValue, 400);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setShowResults(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        searchUsersByFullname();
    }, [debounce]);

    const searchUsersByFullname = async () => {
        if (!debounce.trim()) {
            setSearchResult([]);
            return;
        }

        const list_search = await UserService.searchUsersByFullname(
            searchValue
        );
        setSearchResult(list_search.data);
    };

    const handleOnChangeSearch = (e) => {
        setSearchValue(e.target.value);
        setShowResults(true);
    };

    const handleLogout = async () => {
        let res = await UserService.logout();
        if (res && res.errCode === 0) {
            dispatch(logout());
            navigate("/login-auth");
            toast.success(res.message);
        } else {
            toast.error(res.message);
        }
    };

    const handleAddFriend = async (id) => {
        let res = await UserService.addNewFriend(account.id, id);
        if (res && res.errCode === 0) {
            toast.success(res.message);
        } else {
            toast.info(res.message);
        }
    };

    const handleShowProfile = (id) => {
        if (account.id === id) {
            navigate(`/profile`);
        } else {
            navigate(`/profile/${id}`);
        }
        setShowResults(false);
    };

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Header
                className="d-flex align-items-center justify-content-between"
                style={{
                    position: "fixed",
                    width: "100%",
                    zIndex: "100",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 24px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            background: "#f0f2f5",
                            border: "2px solid #e1e8ed",
                            fontSize: "18px",
                            cursor: "pointer",
                            color: "#14171a",
                            padding: "0",
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            transition: "all 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "600",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "rgba(29, 161, 242, 0.1)";
                            e.currentTarget.style.borderColor = "#1da1f2";
                            e.currentTarget.style.color = "#1da1f2";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "#f0f2f5";
                            e.currentTarget.style.borderColor = "#e1e8ed";
                            e.currentTarget.style.color = "#14171a";
                        }}
                    >
                        {collapsed ? "☰" : "✕"}
                    </button>
                    <div className="logo">
                        Social Network
                    </div>
                </div>
                <div className="search-container" ref={searchRef}>
                    <div className="search-wrapper">
                        <Input
                            placeholder="Search people..."
                            onChange={handleOnChangeSearch}
                            size="large"
                            prefix={
                                <SearchOutlined style={{ color: "#65676b" }} />
                            }
                            onClick={() => {
                                if (searchResult.length > 0) {
                                    setShowResults(true);
                                }
                            }}
                            style={{
                                width: "320px",
                                borderRadius: "20px",
                                backgroundColor: "#f0f2f5",
                                border: "none",
                                boxShadow: "none",
                            }}
                        />
                    </div>
                    {showResults && searchResult.length > 0 && (
                        <div className="search-results">
                            <div className="results-list">
                                {searchResult.map((user) => (
                                    <div
                                        key={user.id}
                                        className="result-item"
                                        onClick={() =>
                                            handleShowProfile(user.id)
                                        }
                                    >
                                        <div className="user-avatar">
                                            <img
                                                src={`http://localhost:3001${user.avatar}`}
                                                alt={user.fullName}
                                            />
                                        </div>
                                        <div className="user-info">
                                            <div className="user-name">
                                                {user.fullName}
                                            </div>
                                            {user.id === account.id ? (
                                                <div className="user-status">
                                                    Bạn
                                                </div>
                                            ) : user.friends.includes(
                                                  account.id
                                              ) ? (
                                                <div className="user-status">
                                                    Bạn bè
                                                </div>
                                            ) : (
                                                <div className="user-status">
                                                    Người lạ
                                                </div>
                                            )}
                                        </div>

                                        {/* Nút thêm bạn nếu chưa là bạn */}
                                        {user.id !== account.id &&
                                            !user.friends.includes(
                                                account.id
                                            ) && (
                                                <button
                                                    className="add-friend-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Ngăn navigate khi nhấn nút
                                                        handleAddFriend(
                                                            user.id
                                                        ); // Gọi hàm thêm bạn
                                                    }}
                                                >
                                                    <PlusCircleFilled />
                                                </button>
                                            )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="profile">
                    <Dropdown
                        menu={{
                            items: [
                                {
                                    key: "profile",
                                    label: "Profile",
                                    onClick: () => navigate(`/profile`),
                                },
                                {
                                    key: "logout",
                                    label: "Logout",
                                    onClick: handleLogout,
                                },
                            ],
                        }}
                        trigger={["hover"]}
                    >
                        <div className="profile">
                            <img
                                src={`http://localhost:3001${account.avatar}`}
                                alt="Avatar"
                            />
                            <span>
                                {account.fullName}
                            </span>
                        </div>
                    </Dropdown>
                </div>
            </Header>

            <Layout style={{ paddingTop: "60px", background: "#f0f2f5" }}>
                <Sider
                    collapsed={collapsed}
                    onCollapse={(value) => setCollapsed(value)}
                    width={280}
                    theme="light"
                    className="side-home-left"
                    collapsible
                    collapsedWidth={80}
                    trigger={null}
                >
                    <MenuLeftHome />
                </Sider>
                <CollapsedContext.Provider value={collapsed}>
                    <Content
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            minHeight: "calc(100vh - 60px)",
                            padding: "0",
                            marginLeft: collapsed ? "80px" : "280px",
                            marginRight: window.innerWidth > 1400 ? "300px" : "0",
                            transition: "all 0.3s ease",
                            background: "#f0f2f5",
                        }}
                    >
                        <Outlet />
                    </Content>
                </CollapsedContext.Provider>
                {window.innerWidth > 1400 && (
                    <Sider width={300} theme="light" className="side-home-right">
                        <div className="community-chats">
                            <div className="title">Community Chats</div>
                            <ListFriend />
                        </div>
                    </Sider>
                )}
            </Layout>
        </Layout>
    );
};

export default MainLayout;
