from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.by import By
from test_selenium.utils.base_page import BasePage
from test_selenium.utils.locators import MessagePageLocators
import time

class MessagePage(BasePage):
    """Page Object cho trang tin nhắn"""
    
    def __init__(self, driver, base_url):
        super().__init__(driver)
        self.base_url = base_url
    
    def navigate(self):
        """Mở trang tin nhắn"""
        self.navigate_to(f"{self.base_url}/messages")
        # Đợi trang load và danh sách bạn bè xuất hiện
        import time
        time.sleep(2)
        time.sleep(2)
    
    def select_friend(self, friend_name):
        """Chọn bạn bè để chat"""
        locator = MessagePageLocators.friend_item_by_name(friend_name)
        self.click(locator)
        time.sleep(1.5)
    
    def type_message(self, message_text):
        """Nhập tin nhắn vào ô input"""
        self.type(MessagePageLocators.CHAT_INPUT, message_text)
    
    def click_send(self):
        """Click nút gửi"""
        self.click(MessagePageLocators.SEND_BUTTON)
        time.sleep(0.5)
    
    def send_message(self, message_text):
        """Gửi tin nhắn (nhập + gửi)"""
        self.type_message(message_text)
        self.click_send()
        time.sleep(1.5)
    
    def get_all_messages(self):
        """Lấy tất cả tin nhắn trong chat"""
        time.sleep(1)
        messages = self.find_elements(MessagePageLocators.MESSAGE_ITEMS, timeout=5)
        return [msg.text for msg in messages if msg.text.strip()]
    
    def get_last_message(self):
        """Lấy tin nhắn cuối cùng"""
        try:
            time.sleep(1)
            last_msg = self.find_element(MessagePageLocators.LAST_MESSAGE, timeout=5)
            return last_msg.text
        except:
            messages = self.get_all_messages()
            return messages[-1] if messages else None
    
    def upload_image(self, image_path):
        """Upload ảnh vào tin nhắn"""
        upload_input = self.find_element(MessagePageLocators.UPLOAD_IMAGE_BUTTON)
        upload_input.send_keys(image_path)
        time.sleep(2)
    
    def get_message_count(self):
        """Đếm số lượng tin nhắn"""
        messages = self.find_elements(MessagePageLocators.MESSAGE_ITEMS, timeout=5)
        return len(messages)
    
    def is_message_displayed(self, message_text, timeout=5):
        """Kiểm tra tin nhắn có hiển thị không"""
        try:
            locator = MessagePageLocators.message_by_content(message_text)
            return self.is_element_visible(locator, timeout)
        except:
            return False
    
    def wait_for_new_message(self, expected_count, timeout=10):
        """Chờ tin nhắn mới xuất hiện"""
        start_time = time.time()
        while time.time() - start_time < timeout:
            current_count = self.get_message_count()
            if current_count >= expected_count:
                return True
            time.sleep(0.5)
        return False
    
    def clear_message_input(self):
        """Xóa nội dung ô nhập tin nhắn"""
        message_input = self.find_element(MessagePageLocators.MESSAGE_INPUT)
        message_input.clear()
    
    def is_friend_list_visible(self):
        """Kiểm tra danh sách bạn bè có hiển thị không"""
        return self.is_element_visible(MessagePageLocators.FRIENDS_LIST, timeout=5)
