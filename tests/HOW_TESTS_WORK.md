# 📚 HƯỚNG DẪN: CÁCH TEST CASE HOẠT ĐỘNG - PASS/FAIL

## 🎯 Cách Xác Định Test Pass/Fail

### ⚖️ NGUYÊN TẮC CƠ BẢN:
Test case **PASS** ✅ khi:
- Tất cả các câu lệnh `assert` đều **ĐÚNG** (True)
- Không có exception/error nào xảy ra
- Code chạy từ đầu đến cuối không lỗi

Test case **FAIL** ❌ khi:
- Bất kỳ câu lệnh `assert` nào **SAI** (False)
- Có exception/error xảy ra (NoSuchElementException, TimeoutException, etc.)
- Element không tìm thấy hoặc không thao tác được

---

## 📝 PHÂN TÍCH TỪNG TEST CASE

### ✅ **TC01: test_send_text_message_success** 
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 27-42)

```python
def test_send_text_message_success(self):
    """TC01: Gửi tin nhắn text thành công"""
    self.message_page.navigate()  # 1️⃣ Điều hướng đến trang message
    
    # 2️⃣ Chọn bạn bè để chat
    self.message_page.select_friend(self.test_user_2_fullname)
    
    # 3️⃣ Đếm số tin nhắn hiện tại
    initial_count = self.message_page.get_message_count()
    
    # 4️⃣ Tạo tin nhắn test với timestamp
    test_message = f"Xin chào! Test message {int(time.time())}"
    self.message_page.send_message(test_message)
    
    # ⚖️ ASSERTION 1: Kiểm tra số tin nhắn tăng lên
    assert self.message_page.wait_for_new_message(initial_count + 1, timeout=10)
    # ☝️ PASS nếu: Số tin nhắn tăng từ initial_count → initial_count + 1
    # ❌ FAIL nếu: Tin nhắn không xuất hiện sau 10 giây
    
    # ⚖️ ASSERTION 2: Kiểm tra nội dung tin nhắn
    last_message = self.message_page.get_last_message()
    assert test_message in last_message
    # ☝️ PASS nếu: Tin nhắn vừa gửi xuất hiện trong last_message
    # ❌ FAIL nếu: Nội dung không khớp
```

**PASS KHI:**
- ✅ Điều hướng thành công đến `/messages`
- ✅ Click chọn được friend `vongkyminh1`
- ✅ Gửi tin nhắn thành công
- ✅ Tin nhắn xuất hiện trong chat (số lượng tăng +1)
- ✅ Nội dung tin nhắn đúng với test_message

**FAIL KHI:**
- ❌ Không tìm thấy friend trong danh sách
- ❌ Click send button bị chặn (element click intercepted)
- ❌ Tin nhắn không xuất hiện sau 10 giây
- ❌ Nội dung tin nhắn không khớp

---

### ✅ **TC02: test_send_empty_message**
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 44-55)

```python
def test_send_empty_message(self):
    """TC02: Gửi tin nhắn rỗng - phải không cho gửi"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    # 1️⃣ Đếm số tin nhắn trước khi gửi
    initial_count = self.message_page.get_message_count()
    
    # 2️⃣ Thử gửi tin nhắn rỗng
    self.message_page.type_message("")
    self.message_page.click_send()
    time.sleep(2)
    
    # 3️⃣ Đếm lại số tin nhắn
    current_count = self.message_page.get_message_count()
    
    # ⚖️ ASSERTION: Số tin nhắn KHÔNG THAY ĐỔI
    assert current_count == initial_count
    # ☝️ PASS nếu: Số tin nhắn vẫn giữ nguyên (không gửi được)
    # ❌ FAIL nếu: Số tin nhắn tăng lên (cho phép gửi empty)
```

**LOGIC:**
- Test này kiểm tra **validation** của frontend
- Frontend phải **CHẶN** không cho gửi tin nhắn rỗng
- Nếu gửi được → Bug trong validation → Test FAIL

**PASS KHI:**
- ✅ Frontend chặn gửi tin nhắn rỗng
- ✅ Số tin nhắn không thay đổi (current_count == initial_count)

**FAIL KHI:**
- ❌ Frontend cho phép gửi empty message
- ❌ Số tin nhắn tăng lên

---

### ❌ **TC03: test_send_message_with_emoji** (HIỆN TẠI FAIL)
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 57-65)

```python
def test_send_message_with_emoji(self):
    """TC03: Gửi tin nhắn có emoji"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    emoji_message = "Hello 😊❤️🎉"
    self.message_page.send_message(emoji_message)
    # ☝️ ❌ LỖI XẢY RA NGAY DÒNG NÀY!
    # ChromeDriver không hỗ trợ emoji (BMP character limitation)
    time.sleep(2)
    
    last_message = self.message_page.get_last_message()
    assert "Hello" in last_message
```

**TẠI SAO FAIL:**
```
❌ ERROR: selenium.common.exceptions.WebDriverException
   Message: ChromeDriver only supports characters in the BMP
```

**CHỖ CODE LỖI:**
- File: `test_selenium/pages/message_page.py`
- Method: `send_message()` → `type_message()` → `element.send_keys(emoji_message)`
- Dòng gây lỗi: `element.send_keys("Hello 😊❤️🎉")`

**CÁCH FIX:**
```python
# Option 1: Dùng JavaScript executor
def send_message(self, message_text):
    chat_input = self.find_element(MessagePageLocators.CHAT_INPUT)
    # Dùng JavaScript thay vì send_keys
    self.driver.execute_script("arguments[0].value = arguments[1];", chat_input, message_text)
    self.click_send()

# Option 2: Dùng Firefox thay Chrome
# Firefox hỗ trợ emoji tốt hơn
```

---

### ❌ **TC04: test_send_long_message** (HIỆN TẠI FAIL)
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 67-75)

```python
def test_send_long_message(self):
    """TC04: Gửi tin nhắn dài"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    long_message = "A" * 500  # Tin nhắn dài 500 ký tự "AAA...A"
    self.message_page.send_message(long_message)
    time.sleep(2)
    
    # ⚖️ ASSERTION: Kiểm tra tin nhắn có chứa "A"
    assert self.message_page.is_message_displayed("A", timeout=5)
    # ❌ FAIL: Không tìm thấy text "A" trong message
```

**TẠI SAO FAIL:**
```
❌ ERROR: AssertionError: assert False
```

**CHỖ CODE KIỂM TRA:**
- File: `test_selenium/pages/message_page.py`
- Method: `is_message_displayed()`
- Vấn đề: Locator không tìm thấy message content hoặc UI hiển thị khác với expected

**CÁCH FIX:**
```python
# Thay vì kiểm tra text "A", nên kiểm tra last message
def test_send_long_message(self):
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    initial_count = self.message_page.get_message_count()
    long_message = "A" * 500
    self.message_page.send_message(long_message)
    
    # Fix: Đợi số tin nhắn tăng
    assert self.message_page.wait_for_new_message(initial_count + 1, timeout=10)
    # Kiểm tra last message chứa "AAA"
    last_message = self.message_page.get_last_message()
    assert "AAA" in last_message
```

---

### ❌ **TC05: test_send_special_characters** (HIỆN TẠI FAIL)
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 77-85)

```python
def test_send_special_characters(self):
    """TC05: Gửi tin nhắn có ký tự đặc biệt"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    special_message = "Test !@#$%^&*()_+-=[]{}|;:',.<>?/`~"
    self.message_page.send_message(special_message)
    # ☝️ ❌ LỖI XẢY RA KHI CLICK SEND BUTTON!
    time.sleep(2)
    
    last_message = self.message_page.get_last_message()
    assert "Test" in last_message
```

**TẠI SAO FAIL:**
```
❌ ERROR: selenium.common.exceptions.ElementClickInterceptedException
   Message: element click intercepted: Element is not clickable at point (1241, 541)
```

**CHỖ CODE LỖI:**
- File: `test_selenium/pages/message_page.py`
- Method: `click_send()` → `self.click(MessagePageLocators.SEND_BUTTON)`
- File: `test_selenium/utils/base_page.py`
- Dòng: `element.click()`

**NGUYÊN NHÂN:**
- Send button bị che khuất bởi element khác
- Hoặc button nằm ngoài viewport

**CÁCH FIX:**
```python
# File: test_selenium/pages/message_page.py
def click_send(self):
    """Click nút gửi tin nhắn"""
    # Option 1: Scroll element vào view
    send_button = self.find_element(MessagePageLocators.SEND_BUTTON)
    self.driver.execute_script("arguments[0].scrollIntoView(true);", send_button)
    time.sleep(0.5)
    send_button.click()
    
    # Option 2: Dùng JavaScript click
    send_button = self.find_element(MessagePageLocators.SEND_BUTTON)
    self.driver.execute_script("arguments[0].click();", send_button)
```

---

### ✅ **TC06: test_send_multiple_messages**
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 87-99)

```python
def test_send_multiple_messages(self):
    """TC06: Gửi nhiều tin nhắn liên tiếp"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    messages = ["Message 1", "Message 2", "Message 3"]
    
    # 1️⃣ Gửi 3 tin nhắn
    for msg in messages:
        self.message_page.send_message(msg)
        time.sleep(1)
    
    # 2️⃣ Lấy tất cả tin nhắn trong chat
    all_messages = self.message_page.get_all_messages()
    all_messages_text = " ".join(all_messages)
    
    # ⚖️ ASSERTION: Kiểm tra cả 3 tin nhắn đều có trong chat
    for msg in messages:
        assert msg in all_messages_text
        # ☝️ PASS nếu: Tất cả 3 message đều tìm thấy
        # ❌ FAIL nếu: Thiếu bất kỳ message nào
```

**PASS KHI:**
- ✅ Cả 3 tin nhắn đều gửi thành công
- ✅ Tất cả đều hiển thị trong chat history

**FAIL KHI:**
- ❌ Một trong 3 tin nhắn không gửi được
- ❌ Tin nhắn gửi nhưng không hiển thị trong UI

---

### ⊘ **TC07: test_send_message_with_image** (SKIPPED)
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 101-112)

```python
@pytest.mark.skip(reason="Cần cấu hình đường dẫn file upload")
def test_send_message_with_image(self):
    # Test bị SKIP - không chạy
```

**TẠI SAO SKIP:**
- Có decorator `@pytest.mark.skip()`
- Test này được bỏ qua, không chạy
- Cần chuẩn bị file ảnh trước khi chạy

---

### ❌ **TC08: test_xss_prevention** (HIỆN TẠI FAIL)
**File:** `test_selenium/test_cases/test_send_message.py` (Dòng 114-130)

```python
def test_xss_prevention(self):
    """TC08: Kiểm tra bảo mật - XSS attack"""
    self.message_page.navigate()
    self.message_page.select_friend(self.test_user_2_fullname)
    
    # 1️⃣ Gửi XSS payload
    xss_payload = "<script>alert('XSS')</script>"
    self.message_page.send_message(xss_payload)
    # ☝️ ❌ LỖI XẢY RA: Element click intercepted (giống TC05)
    time.sleep(2)
    
    # 2️⃣ Kiểm tra có alert popup không
    alert_present = False
    try:
        self.driver.switch_to.alert
        alert_present = True
    except:
        alert_present = False
    
    # ⚖️ ASSERTION: KHÔNG được có alert
    assert not alert_present, "XSS vulnerability detected!"
    # ☝️ PASS nếu: Không có alert (frontend đã escape HTML)
    # ❌ FAIL nếu: Có alert (XSS vulnerability)
```

**TẠI SAO FAIL:**
- Giống TC05, lỗi khi click send button
- Không phải do XSS, mà do element click intercepted

---

## 🔍 TÌM CODE KIỂM TRA (ASSERTION) Ở ĐÂU?

### 1️⃣ **Trong Test Case Files:**
File: `test_selenium/test_cases/test_send_message.py`
```python
# Tìm kiếm keyword "assert"
assert condition, "error message"
assert self.message_page.wait_for_new_message(...)  # Dòng 40
assert test_message in last_message                 # Dòng 42
assert current_count == initial_count               # Dòng 54
assert "Hello" in last_message                      # Dòng 64
# ... và nhiều hơn
```

### 2️⃣ **Trong Page Object Methods:**
File: `test_selenium/pages/message_page.py`

```python
def wait_for_new_message(self, expected_count, timeout=10):
    """Đợi tin nhắn mới xuất hiện"""
    start_time = time.time()
    while time.time() - start_time < timeout:
        current = self.get_message_count()
        if current >= expected_count:
            return True  # ✅ PASS: Tin nhắn xuất hiện
        time.sleep(0.5)
    return False  # ❌ FAIL: Timeout
```

### 3️⃣ **Trong Element Locator:**
File: `test_selenium/utils/base_page.py`

```python
def find_element(self, locator, timeout=10):
    """Tìm element trên page"""
    try:
        element = WebDriverWait(self.driver, timeout).until(
            EC.presence_of_element_located(locator)
        )
        return element  # ✅ Tìm thấy
    except TimeoutException:
        # ❌ FAIL: Không tìm thấy element sau timeout
        raise NoSuchElementException(f"Cannot find element {locator}")
```

---

## 📊 TÓM TẮT KẾT QUẢ HIỆN TẠI

| Test Case | Status | Lý Do | Code Check Ở Đâu |
|-----------|--------|-------|-------------------|
| TC01: Send text | ✅ PASS | Tất cả assertion đúng | Dòng 40, 42 |
| TC02: Empty msg | ✅ PASS | Validation đúng | Dòng 54 |
| TC03: Emoji | ❌ FAIL | ChromeDriver limitation | message_page.py:30 |
| TC04: Long msg | ❌ FAIL | Assertion fail | Dòng 74 |
| TC05: Special chars | ❌ FAIL | Click intercepted | message_page.py:34 |
| TC06: Multiple | ✅ PASS | Tất cả msg tìm thấy | Dòng 97-98 |
| TC07: Image | ⊘ SKIP | Decorator @skip | Dòng 101 |
| TC08: XSS | ❌ FAIL | Click intercepted | message_page.py:34 |

---

## 🛠️ CÁCH DEBUG KHI TEST FAIL

### Bước 1: Xem Lỗi Trong Console
```bash
pytest test_selenium/test_cases/test_send_message.py::TestSendMessage::test_send_message_with_emoji -v
```

Output:
```
FAILED test_send_message.py::TestSendMessage::test_send_message_with_emoji
E   selenium.common.exceptions.WebDriverException: 
E   Message: ChromeDriver only supports characters in the BMP
```

### Bước 2: Tìm File & Dòng Code Lỗi
Trong error traceback:
```
test_selenium\pages\message_page.py:30: in type_message
    element.send_keys(message_text)
```
→ Lỗi ở file `message_page.py`, dòng 30, method `type_message()`

### Bước 3: Mở File & Xem Code
```python
# File: test_selenium/pages/message_page.py
def type_message(self, message_text):
    """Nhập nội dung tin nhắn"""
    chat_input = self.find_element(MessagePageLocators.CHAT_INPUT)
    chat_input.clear()
    chat_input.send_keys(message_text)  # ← DÒNG 30: LỖI Ở ĐÂY!
```

### Bước 4: Fix Code
```python
# Fix: Dùng JavaScript thay send_keys
def type_message(self, message_text):
    chat_input = self.find_element(MessagePageLocators.CHAT_INPUT)
    # Dùng JavaScript executor cho emoji
    self.driver.execute_script(
        "arguments[0].value = arguments[1];", 
        chat_input, 
        message_text
    )
    # Trigger input event
    self.driver.execute_script(
        "arguments[0].dispatchEvent(new Event('input', { bubbles: true }));",
        chat_input
    )
```

---

## 📚 KEYWORDS QUAN TRỌNG

### ✅ Test PASS:
- `assert condition` → True
- `return True`
- Không có exception
- Element tìm thấy và thao tác thành công

### ❌ Test FAIL:
- `assert condition` → False → **AssertionError**
- `raise Exception` → Lỗi xảy ra
- Element không tìm thấy → **NoSuchElementException**
- Element không click được → **ElementClickInterceptedException**
- Timeout → **TimeoutException**

### 📍 Vị Trí Code Check:
1. **Test files:** `assert ...` statements
2. **Page objects:** `return True/False` trong methods
3. **Base page:** Exception handling trong `find_element()`, `click()`
4. **Locators:** Element selectors trong `locators.py`

---

## 🎓 BEST PRACTICES

### ✅ Nên Làm:
```python
# 1. Assert rõ ràng với message
assert condition, "Expected X but got Y"

# 2. Đợi element xuất hiện
self.wait_for_element(locator, timeout=10)

# 3. Kiểm tra cả positive & negative cases
assert message_sent == True
assert empty_message_sent == False
```

### ❌ Không Nên:
```python
# 1. Assert không có message
assert condition  # Không biết lý do fail

# 2. Hard-coded sleep
time.sleep(5)  # Nên dùng WebDriverWait

# 3. Assert quá chung chung
assert True  # Không test gì cả
```

---

**Tóm lại:** Mỗi test case có nhiều **assertion points** (điểm kiểm tra). Chỉ cần 1 assertion FAIL → toàn bộ test case FAIL. Xem error traceback để biết chính xác dòng code nào gây lỗi! 🎯
