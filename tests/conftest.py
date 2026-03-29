import pytest
from selenium import webdriver
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.chrome.options import Options as ChromeOptions
from dotenv import load_dotenv
import os

load_dotenv()

@pytest.fixture(scope="function")
def driver():
    """Khởi tạo Chrome WebDriver cho mỗi test case"""
    chrome_options = ChromeOptions()

    if os.getenv("HEADLESS", "false").lower() == "true":
        chrome_options.add_argument("--headless=new")

    chrome_options.add_argument("--start-maximized")
    chrome_options.add_argument("--disable-notifications")
    chrome_options.add_argument("--disable-popup-blocking")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")

    # Selenium 4.6+ tự động quản lý driver thông qua Selenium Manager
    # Không cần webdriver-manager nữa
    driver = webdriver.Chrome(options=chrome_options)
    print("Chrome WebDriver da khoi tao thanh cong!")

    driver.implicitly_wait(int(os.getenv("IMPLICIT_WAIT", "10")))

    yield driver

    driver.quit()

@pytest.fixture(scope="session")
def base_url():
    """Trả về base URL của ứng dụng"""
    return os.getenv("BASE_URL", "http://localhost:5173")

@pytest.fixture(scope="session")
def test_user():
    """Trả về thông tin user test"""
    return {
        "username": os.getenv("TEST_USERNAME", "thuantri"),
        "password": os.getenv("TEST_PASSWORD", "12345678")
    }

@pytest.fixture(scope="session")
def test_user_2():
    """Trả về thông tin user thứ 2 để test chat"""
    return {
        "username": os.getenv("TEST_USER_2", "testuser2")
    }
