from selenium.webdriver.common.keys import Keys
from test_selenium.utils.base_page import BasePage
from test_selenium.utils.locators import LoginPageLocators

class LoginPage(BasePage):
    """Page Object cho trang đăng nhập"""
    
    def __init__(self, driver, base_url):
        super().__init__(driver)
        self.base_url = base_url
    
    def navigate(self):
        """Mở trang đăng nhập"""
        self.navigate_to(f"{self.base_url}/login-auth")
        # Đợi trang load xong (React cần thời gian render)
        import time
        time.sleep(2)  # Đợi React render component
    
    def enter_username(self, username):
        """Nhập username"""
        self.type(LoginPageLocators.USERNAME_INPUT, username)
    
    def enter_password(self, password):
        """Nhập password"""
        self.type(LoginPageLocators.PASSWORD_INPUT, password)
    
    def click_login(self):
        """Click nút đăng nhập"""
        self.click(LoginPageLocators.LOGIN_BUTTON)
    
    def login(self, username, password):
        """Thực hiện đăng nhập đầy đủ"""
        self.navigate()
        self.enter_username(username)
        self.enter_password(password)
        self.click_login()
    
    def get_error_message(self):
        """Lấy thông báo lỗi"""
        if self.is_element_visible(LoginPageLocators.ERROR_MESSAGE, timeout=3):
            return self.get_text(LoginPageLocators.ERROR_MESSAGE)
        return None
    
    def is_login_successful(self):
        """Kiểm tra đăng nhập thành công (redirect về home)"""
        return "/login-auth" not in self.get_current_url()
