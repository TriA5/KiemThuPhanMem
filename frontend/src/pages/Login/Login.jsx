import "./Login.scss";
import { Form, Input, Button } from "antd";
import { UserOutlined, LockOutlined, LoginOutlined } from "@ant-design/icons";
import UserService from "../../service/UserService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../store/redux/actions/userActions";
import { useEffect } from "react";

function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const access_token = useSelector((state) => state.user.access_token);

    useEffect(() => {
        if (access_token) {
            navigate("/");
        }
    }, [access_token]);

    const handleLogin = async (data) => {
        try {
            let res = await UserService.login(data);
            if (res && res.errCode === 0) {
                dispatch(setUser({ access_token: res.data }));
                navigate("/");
                toast.success("Login success!");
            } else {
                toast.error(res.message || "Đăng nhập không thành công");
            }
        } catch (error) {
            if (typeof error === "string") {
                toast.error(error);
            } else if (error && error.message) {
                toast.error(error.message);
            } else {
                toast.error("Có lỗi xảy ra, vui lòng thử lại sau");
            }
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log("Lỗi:", errorInfo);
    };

    const handleRegisterClick = () => {
        navigate("/register");
    };

    return (
        <div className="auth-container">
            {/* Left side - Branding */}
            <div className="auth-left">
                <div className="brand-content">
                    <div className="brand-logo">
                        <div className="logo-circle">
                            <div className="logo-inner">
                                <span className="logo-text">SN</span>
                            </div>
                        </div>
                    </div>
                    <h1 className="brand-title">Social Network</h1>
                    <p className="brand-subtitle">Connect with friends and the world around you</p>
                    <div className="features">
                        <div className="feature-item">
                            <div className="feature-icon">⚡</div>
                            <div className="feature-text">Lightning Fast</div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">🔒</div>
                            <div className="feature-text">Secure Connection</div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">🌐</div>
                            <div className="feature-text">Global Network</div>
                        </div>
                    </div>
                </div>
                <div className="circuit-decoration">
                    <div className="circuit-line line-1"></div>
                    <div className="circuit-line line-2"></div>
                    <div className="circuit-node node-1"></div>
                    <div className="circuit-node node-2"></div>
                </div>
            </div>

            {/* Right side - Login Form */}
            <div className="auth-right">
                <div className="form-container">
                    <div className="form-header">
                        <h2>Welcome Back</h2>
                        <p>Enter your credentials to access your account</p>
                    </div>

                    <Form
                        name="loginForm"
                        onFinish={handleLogin}
                        onFinishFailed={onFinishFailed}
                        initialValues={{ username: "", password: "" }}
                        size="large"
                        className="modern-form"
                    >
                        <Form.Item
                            name="username"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your username!",
                                },
                            ]}
                        >
                            <Input
                                prefix={<UserOutlined className="input-icon" />}
                                placeholder="Username"
                                className="modern-input"
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: "Please enter your password!",
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="input-icon" />}
                                placeholder="Password"
                                className="modern-input"
                            />
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<LoginOutlined />}
                                className="submit-btn"
                                block
                            >
                                Sign In
                            </Button>
                        </Form.Item>
                    </Form>

                    <div className="form-footer">
                        <span>Don't have an account?</span>
                        <Button
                            type="link"
                            onClick={handleRegisterClick}
                            className="link-btn"
                        >
                            Create Account
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
