# 🧪 WAG Social Network - Selenium Automation Tests

Bộ test automation cho dự án WAG Social Network sử dụng Selenium WebDriver + Pytest.

## 📋 Cấu trúc thư mục

```
tests/
├── selenium/
│   ├── pages/              # Page Object Models
│   │   ├── login_page.py
│   │   └── message_page.py
│   ├── test_cases/         # Test cases
│   │   ├── test_login.py
│   │   └── test_send_message.py
│   └── utils/              # Utilities
│       ├── base_page.py
│       └── locators.py
├── reports/                # Test reports
├── conftest.py            # Pytest fixtures
├── pytest.ini             # Pytest configuration
├── requirements.txt       # Dependencies
└── .env.example          # Environment variables template
```

## 🚀 Cài đặt

### 1. Cài đặt Python dependencies

```powershell
cd tests
pip install -r requirements.txt
```

### 2. Cấu hình environment

```powershell
cp .env.example .env
```

Chỉnh sửa file `.env`:

```env
BASE_URL=http://localhost:5173
API_URL=http://localhost:3001
TEST_USERNAME=vongkyminh
TEST_PASSWORD=12345678
TEST_USER_2=testuser2
BROWSER=chrome
HEADLESS=false
```

### 3. Cài đặt WebDriver

WebDriver sẽ tự động được cài đặt qua `webdriver-manager`. Không cần tải thủ công.

## ▶️ Chạy Tests

### Chạy tất cả tests

```powershell
pytest
```

### Chạy test cho chức năng cụ thể

```powershell
# Test gửi tin nhắn
pytest test_selenium/test_cases/test_send_message.py

# Test đăng nhập
pytest test_selenium/test_cases/test_login.py
```

### Chạy 1 test case cụ thể

```powershell
pytest test_selenium/test_cases/test_send_message.py::TestSendMessage::test_send_text_message_success
```

### Chạy với HTML report

```powershell
pytest --html=reports/report.html --self-contained-html
```

### Chạy với verbose mode

```powershell
pytest -v -s
```

### Chạy với markers

```powershell
# Chạy smoke tests
pytest -m smoke

# Chạy message tests
pytest -m message
```

## 📊 Xem Test Reports

Sau khi chạy test, mở file report:

```powershell
reports/report.html
```

## 🧪 Test Cases hiện có

### Login Tests (`test_login.py`)
- ✅ TC01: Đăng nhập thành công
- ✅ TC02: Đăng nhập sai mật khẩu
- ✅ TC03: Đăng nhập với trường rỗng
- ✅ TC04: Đăng nhập username không tồn tại

### Message Tests (`test_send_message.py`)
- ✅ TC01: Gửi tin nhắn text thành công
- ✅ TC02: Gửi tin nhắn rỗng (validate)
- ✅ TC03: Gửi tin nhắn có emoji
- ✅ TC04: Gửi tin nhắn dài
- ✅ TC05: Gửi tin nhắn có ký tự đặc biệt
- ✅ TC06: Gửi nhiều tin nhắn liên tiếp
- ⏭️ TC07: Gửi tin nhắn kèm ảnh (skipped)
- ✅ TC08: Kiểm tra bảo mật XSS

## 🔧 Tùy chỉnh

### Thay đổi trình duyệt

Chỉnh sửa `conftest.py` để dùng Firefox hoặc Edge:

```python
# Firefox
from selenium.webdriver.firefox.service import Service
from webdriver_manager.firefox import GeckoDriverManager
driver = webdriver.Firefox(service=Service(GeckoDriverManager().install()))

# Edge
from selenium.webdriver.edge.service import Service
from webdriver_manager.microsoft import EdgeChromiumDriverManager
driver = webdriver.Edge(service=Service(EdgeChromiumDriverManager().install()))
```

### Chạy headless mode

Trong file `.env`:

```env
HEADLESS=true
```

## 📝 Viết Test Case mới

Tạo file mới trong `test_selenium/test_cases/`:

```python
import pytest
from tests.selenium.pages.login_page import LoginPage

class TestNewFeature:
    
    @pytest.fixture(autouse=True)
    def setup(self, driver, base_url):
        self.driver = driver
        self.login_page = LoginPage(driver, base_url)
    
    def test_new_feature(self):
        # Test logic
        assert True
```

## 🐛 Troubleshooting

### Lỗi: WebDriver không tìm thấy

```powershell
pip install --upgrade webdriver-manager
```

### Lỗi: Element không tìm thấy

- Kiểm tra lại locators trong `utils/locators.py`
- Tăng `EXPLICIT_WAIT` trong `.env`
- Kiểm tra ứng dụng đã chạy chưa

### Lỗi: Chrome version không khớp

```powershell
pip install --upgrade selenium webdriver-manager
```

## 📈 CI/CD Integration

Thêm vào GitHub Actions (`.github/workflows/tests.yml`):

```yaml
name: Selenium Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: 3.9
      - name: Install dependencies
        run: |
          cd tests
          pip install -r requirements.txt
      - name: Run tests
        run: |
          cd tests
          pytest --html=reports/report.html
```

## 📞 Liên hệ

Nếu có vấn đề, tạo issue trên GitHub hoặc liên hệ team WAG.
