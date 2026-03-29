import pytest
import time
from test_selenium.pages.login_page import LoginPage

class TestLogin:
    """Test cases cho chức năng đăng nhập"""
    
    @pytest.fixture(autouse=True)
    def setup(self, driver, base_url, test_user):
        """Setup cho mỗi test case"""
        self.driver = driver
        self.base_url = base_url
        self.test_user = test_user
        self.login_page = LoginPage(driver, base_url)
    
    def test_login_success(self):
        """TC01: Đăng nhập thành công với thông tin hợp lệ"""
        self.login_page.login(
            self.test_user["username"],
            self.test_user["password"]
        )
        time.sleep(2)
        
        assert self.login_page.is_login_successful(), "Login should be successful"
        assert "/login" not in self.driver.current_url
    
    def test_login_invalid_password(self):
        """TC02: Đăng nhập với mật khẩu sai"""
        self.login_page.login(
            self.test_user["username"],
            "wrongpassword123"
        )
        time.sleep(2)
        
        assert not self.login_page.is_login_successful()
    
    def test_login_empty_fields(self):
        """TC03: Đăng nhập với trường rỗng"""
        self.login_page.navigate()
        self.login_page.click_login()
        time.sleep(1)
        
        assert "/login" in self.driver.current_url
    
    def test_login_invalid_username(self):
        """TC04: Đăng nhập với username không tồn tại"""
        self.login_page.login(
            "nonexistentuser123456",
            "somepassword"
        )
        time.sleep(2)
        
        assert not self.login_page.is_login_successful()
