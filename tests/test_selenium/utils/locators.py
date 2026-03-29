from selenium.webdriver.common.by import By

class LoginPageLocators:
    """Locators cho trang đăng nhập"""
    # Sử dụng placeholder vì Ant Design không tạo ID cố định
    USERNAME_INPUT = (By.CSS_SELECTOR, "input[placeholder='Username']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "input[placeholder='Password']")
    LOGIN_BUTTON = (By.CSS_SELECTOR, "button[type='submit']")
    ERROR_MESSAGE = (By.CSS_SELECTOR, ".error-message, .ant-message-error, .ant-form-item-explain-error")
    
class HomePageLocators:
    """Locators cho trang chủ"""
    USER_AVATAR = (By.CSS_SELECTOR, ".user-avatar")
    POST_INPUT = (By.CSS_SELECTOR, "textarea[placeholder*='nghĩ gì']")
    FRIEND_LIST = (By.CSS_SELECTOR, ".friend-list")
    
class MessagePageLocators:
    """Locators cho trang tin nhắn - Messages Page"""
    
    # Sidebar (danh sách bạn bè)
    FRIENDS_LIST = (By.CSS_SELECTOR, ".friends-list")
    FRIEND_ITEMS = (By.CSS_SELECTOR, ".friend-item")
    SEARCH_INPUT = (By.CSS_SELECTOR, ".search-input")
    
    # Chat area
    CHAT_HEADER = (By.CSS_SELECTOR, ".chat-header")
    CHAT_MESSAGES_CONTAINER = (By.CSS_SELECTOR, ".chat-messages")
    
    # Messages
    MESSAGE_ITEMS = (By.CSS_SELECTOR, ".message")
    MESSAGE_CONTENT = (By.CSS_SELECTOR, ".message-content")
    LAST_MESSAGE = (By.CSS_SELECTOR, ".message:last-child .message-content p")
    
    # Input area - Ant Design TextArea với placeholder "Aa"
    CHAT_INPUT = (By.CSS_SELECTOR, "textarea.chat-input, textarea[placeholder='Aa']")
    SEND_BUTTON = (By.CSS_SELECTOR, ".send-icon")
    UPLOAD_IMAGE_BUTTON = (By.CSS_SELECTOR, ".action-icon")  # PictureOutlined
    
    @staticmethod
    def friend_item_by_name(name):
        """Locator động để chọn bạn bè trong danh sách"""
        return (By.XPATH, f"//div[contains(@class, 'friend-item')]//h4[text()='{name}']")
    
    @staticmethod
    def message_by_content(content):
        """Locator động để tìm tin nhắn theo nội dung"""
        return (By.XPATH, f"//div[contains(@class, 'message-content') and contains(text(), '{content}')]")
