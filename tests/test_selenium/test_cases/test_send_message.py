import pytest
import time
import os
from test_selenium.pages.login_page import LoginPage
from test_selenium.pages.message_page import MessagePage

class TestSendMessage:
    """Test cases cho chức năng gửi tin nhắn"""
    
    @pytest.fixture(autouse=True)
    def setup(self, driver, base_url, test_user, test_user_2):
        """Setup cho mỗi test case"""
        self.driver = driver
        self.base_url = base_url
        self.test_user = test_user
        self.test_user_2 = test_user_2
        # Lấy fullname của user 2 từ .env
        self.test_user_2_fullname = os.getenv("TEST_USER_2_FULLNAME", "Test User 2")
        self.login_page = LoginPage(driver, base_url)
        self.message_page = MessagePage(driver, base_url)
        
        # Login
        self.login_page.login(
            self.test_user["username"], 
            self.test_user["password"]
        )
        time.sleep(2)
   
    def test_send_text_message_success(self):
        """TC01: Gửi tin nhắn text thành công"""
        self.message_page.navigate()
        
        # Chọn bạn bè để chat (dùng fullname)
        self.message_page.select_friend(self.test_user_2_fullname)
        
        initial_count = self.message_page.get_message_count()
        
        test_message = f"Xin chào! Test message {int(time.time())}"
        self.message_page.send_message(test_message)
        
        assert self.message_page.wait_for_new_message(initial_count + 1, timeout=10)
        
        last_message = self.message_page.get_last_message()
        assert test_message in last_message, f"Expected '{test_message}' in last message, got '{last_message}'"

    def test_send_special_characters(self):
        """TC05: Gửi tin nhắn có ký tự đặc biệt"""
        self.message_page.navigate()
        self.message_page.select_friend(self.test_user_2_fullname)
        
        special_message = "Test !@#$%^&*()_+-=[]{}|;:',.<>?/`~"
        self.message_page.send_message(special_message)
        time.sleep(2)
        
        last_message = self.message_page.get_last_message()
        assert "Test" in last_message
    
    def test_send_multiple_messages(self):
        """TC06: Gửi nhiều tin nhắn liên tiếp"""
        self.message_page.navigate()
        self.message_page.select_friend(self.test_user_2_fullname)
        
        messages = ["Message 1", "Message 2", "Message 3"]
        
        for msg in messages:
            self.message_page.send_message(msg)
            time.sleep(1)
        
        all_messages = self.message_page.get_all_messages()
        all_messages_text = " ".join(all_messages)
        
        for msg in messages:
            assert msg in all_messages_text, f"Message '{msg}' not found in chat"

    def test_xss_prevention(self):
        """TC08: Kiểm tra bảo mật - XSS attack"""
        self.message_page.navigate()
        self.message_page.select_friend(self.test_user_2_fullname)
        
        xss_payload = "<script>alert('XSS')</script>"
        self.message_page.send_message(xss_payload)
        time.sleep(2)
        
        alert_present = False
        try:
            self.driver.switch_to.alert
            alert_present = True
        except:
            alert_present = False
        
        assert not alert_present, "XSS vulnerability detected! Alert should not appear"
