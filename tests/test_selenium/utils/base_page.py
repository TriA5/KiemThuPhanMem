from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException
import os

class BasePage:
    """Base class cho tất cả Page Objects"""
    
    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, int(os.getenv("EXPLICIT_WAIT", "20")))
    
    def find_element(self, locator, timeout=None):
        """Tìm element với explicit wait"""
        try:
            wait_time = timeout if timeout else int(os.getenv("EXPLICIT_WAIT", "20"))
            element = WebDriverWait(self.driver, wait_time).until(
                EC.presence_of_element_located(locator)
            )
            return element
        except TimeoutException:
            raise NoSuchElementException(f"Element {locator} not found within {wait_time} seconds")
    
    def find_elements(self, locator, timeout=None):
        """Tìm nhiều elements"""
        try:
            wait_time = timeout if timeout else int(os.getenv("EXPLICIT_WAIT", "20"))
            elements = WebDriverWait(self.driver, wait_time).until(
                EC.presence_of_all_elements_located(locator)
            )
            return elements
        except TimeoutException:
            return []
    
    def click(self, locator):
        """Click vào element"""
        element = self.wait.until(EC.element_to_be_clickable(locator))
        element.click()
    
    def type(self, locator, text):
        """Nhập text vào input"""
        element = self.find_element(locator)
        element.clear()
        element.send_keys(text)
    
    def get_text(self, locator):
        """Lấy text của element"""
        element = self.find_element(locator)
        return element.text
    
    def is_element_visible(self, locator, timeout=5):
        """Kiểm tra element có hiển thị không"""
        try:
            WebDriverWait(self.driver, timeout).until(
                EC.visibility_of_element_located(locator)
            )
            return True
        except TimeoutException:
            return False
    
    def wait_for_element_disappear(self, locator, timeout=10):
        """Chờ element biến mất"""
        try:
            WebDriverWait(self.driver, timeout).until(
                EC.invisibility_of_element_located(locator)
            )
            return True
        except TimeoutException:
            return False
    
    def scroll_to_element(self, locator):
        """Scroll đến element"""
        element = self.find_element(locator)
        self.driver.execute_script("arguments[0].scrollIntoView(true);", element)
    
    def get_current_url(self):
        """Lấy URL hiện tại"""
        return self.driver.current_url
    
    def navigate_to(self, url):
        """Điều hướng đến URL"""
        self.driver.get(url)
