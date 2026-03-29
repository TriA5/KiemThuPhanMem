import "./Register.scss";
import { Form, Input, Button } from "antd";
import { UserOutlined, LockOutlined, UserAddOutlined, SafetyOutlined } from "@ant-design/icons";
import UserService from "../../service/UserService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

function RegisterPage() {
    const navigate = useNavigate();
    
    const handleRegister = async (data) => {
        if (!/\d/.test(data.password)) {
            toast.error("Password must have numbers");
            return;
        }
        let res = await UserService.register(data);
        if (res && res.errCode === 0) {
            navigate("/login-auth", {
                replace: true,
            });
            toast.success("Registration successful!");
        } else {
            toast.error(res.message);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log("Error:", errorInfo);
    };

    const handleLoginClick = () => {
        navigate("/login-auth");
    };

    return (
        <div className="auth-container register">
            {/* Left Side - Form */}
            <div className="auth-right">
                <div className="form-container">
                    <div className="form-header">
                        <h2>Create Account</h2>
                        <p>Join our community and start connecting</p>
                    </div>

                    <Form
                        name="registerForm"
                        onFinish={handleRegister}
                        onFinishFailed={onFinishFailed}
                        initialValues={{
                            username: "",
                            password: "",
                            confirmPassword: "",
                        }}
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
                                {
                                    min: 8,
                                    message: "Password must be at least 8 characters!",
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="input-icon" />}
                                placeholder="Password"
                                className="modern-input"
                            />
                        </Form.Item>

                        <Form.Item
                            name="confirmPassword"
                            dependencies={["password"]}
                            rules={[
                                {
                                    required: true,
                                    message: "Please confirm your password!",
                                },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue("password") === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(
                                            new Error("Passwords do not match!")
                                        );
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={<SafetyOutlined className="input-icon" />}
                                placeholder="Confirm Password"
                                className="modern-input"
                            />
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<UserAddOutlined />}
                                className="submit-btn"
                                block
                            >
                                Create Account
                            </Button>
                        </Form.Item>
                    </Form>

                    <div className="form-footer">
                        <span>Already have an account?</span>
                        <Button
                            type="link"
                            onClick={handleLoginClick}
                            className="link-btn"
                        >
                            Sign In
                        </Button>
                    </div>
                </div>
            </div>

            {/* Right Side - Branding */}
            <div className="auth-left">
                <div className="brand-content">
                    <div className="brand-logo">
                        <div className="logo-circle">
                            <div className="logo-inner">
                                <span className="logo-text">SN</span>
                            </div>
                        </div>
                    </div>
                    <h1 className="brand-title">Join Us Today</h1>
                    <p className="brand-subtitle">Start your journey with our amazing community</p>
                    <div className="features">
                        <div className="feature-item">
                            <div className="feature-icon">🎉</div>
                            <div className="feature-text">Free Forever</div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">🔐</div>
                            <div className="feature-text">Encrypted Data</div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">🚀</div>
                            <div className="feature-text">Next-Gen Tech</div>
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
        </div>
    );
}

export default RegisterPage;
