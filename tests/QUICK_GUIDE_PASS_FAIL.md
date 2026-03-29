# 🚀 CHEAT SHEET: XÁC ĐỊNH TEST PASS/FAIL NHANH

## ⚡ QUY TẮC VÀNG

```
✅ PASS = Tất cả assert ĐÚNG + Không có lỗi
❌ FAIL = 1 assert SAI hoặc có lỗi
```

---

## 🔍 TÌM CODE KIỂM TRA Ở ĐÂU?

### 1. Tìm từ khóa `assert` trong test file:
```python
# File: test_send_message.py
assert self.message_page.wait_for_new_message(...)  # ← CHECK 1
assert test_message in last_message                 # ← CHECK 2
assert current_count == initial_count               # ← CHECK 3
```

### 2. Đọc error traceback (từ dưới lên):
```
FAILED test_send_message.py::test_send_message_with_emoji
    test_selenium\pages\message_page.py:30: in type_message
        element.send_keys(message_text)
    ↑ LỖI Ở ĐÂY: message_page.py, dòng 30
```

### 3. Mở file được chỉ ra:
```python
# File: test_selenium/pages/message_page.py (Dòng 30)
def type_message(self, message_text):
    chat_input = self.find_element(MessagePageLocators.CHAT_INPUT)
    chat_input.send_keys(message_text)  # ← DÒNG 30 LỖI
```

---

## 📊 BẢNG TRA CỨU NHANH

| Bạn Thấy | Nghĩa Là | File Liên Quan |
|----------|----------|----------------|
| `assert ... in last_message` | Kiểm tra nội dung tin nhắn | `test_send_message.py` |
| `assert count == expected` | Kiểm tra số lượng | `test_send_message.py` |
| `wait_for_new_message()` | Đợi tin nhắn xuất hiện | `message_page.py` |
| `get_last_message()` | Lấy tin nhắn cuối | `message_page.py` |
| `send_message()` | Gửi tin nhắn | `message_page.py` |
| `click_send()` | Click nút Send | `message_page.py` |
| `find_element()` | Tìm element | `base_page.py` |
| `MessagePageLocators.XXX` | Selector của element | `locators.py` |

---

## 🎯 VÍ DỤ CỤ THỂ: TEST SEND MESSAGE

### Code Test:
```python
# File: test_send_message.py (Dòng 27-42)
def test_send_text_message_success(self):
    # BƯỚC 1: Navigate
    self.message_page.navigate()
    
    # BƯỚC 2: Chọn friend
    self.message_page.select_friend("vongkyminh1")
    
    # BƯỚC 3: Đếm tin nhắn ban đầu
    initial_count = self.message_page.get_message_count()
    
    # BƯỚC 4: Gửi tin nhắn
    test_message = "Hello test"
    self.message_page.send_message(test_message)
    
    # ✅ CHECK 1: Số tin nhắn tăng lên?
    assert self.message_page.wait_for_new_message(initial_count + 1)
    #      ↑ PASS nếu: True (tin nhắn xuất hiện)
    #      ↓ FAIL nếu: False (timeout, không thấy tin nhắn)
    
    # ✅ CHECK 2: Nội dung đúng?
    last_message = self.message_page.get_last_message()
    assert test_message in last_message
    #      ↑ PASS nếu: "Hello test" có trong last_message
    #      ↓ FAIL nếu: Không tìm thấy "Hello test"
```

### Kết Quả:
```
✅ PASS: 2/2 checks đúng
   - Check 1: wait_for_new_message = True ✅
   - Check 2: "Hello test" in last_message ✅

❌ FAIL: 1/2 checks sai
   - Check 1: wait_for_new_message = True ✅
   - Check 2: "Hello test" NOT in last_message ❌
```

---

## 🐛 COMMON ERRORS & VỊ TRÍ CODE

### Error 1: ElementClickInterceptedException
```
❌ Element is not clickable at point (x, y)

📍 Code ở đâu:
   File: test_selenium/pages/message_page.py
   Method: click_send()
   Dòng: self.click(MessagePageLocators.SEND_BUTTON)
   
   Nguyên nhân: Send button bị che khuất
   
   Fix: Scroll element vào view hoặc dùng JavaScript click
```

### Error 2: AssertionError
```
❌ AssertionError: assert False

📍 Code ở đâu:
   File: test_selenium/test_cases/test_send_message.py
   Dòng: assert condition
   
   Nguyên nhân: Condition = False (không đúng như expected)
   
   Fix: Debug để xem giá trị thực tế là gì
```

### Error 3: ChromeDriver BMP characters
```
❌ ChromeDriver only supports characters in the BMP

📍 Code ở đâu:
   File: test_selenium/pages/message_page.py
   Method: type_message()
   Dòng: element.send_keys(emoji_message)
   
   Nguyên nhân: ChromeDriver không hỗ trợ emoji
   
   Fix: Dùng JavaScript executor thay send_keys
```

### Error 4: TimeoutException
```
❌ TimeoutException: Element not found after 10s

📍 Code ở đâu:
   File: test_selenium/utils/base_page.py
   Method: find_element()
   Dòng: WebDriverWait(...).until(...)
   
   Nguyên nhân: Element không tồn tại hoặc locator sai
   
   Fix: Kiểm tra locator trong locators.py
```

---

## 🔎 CÁCH DEBUG TỪNG BƯỚC

### Bước 1️⃣: Chạy 1 test riêng
```bash
pytest test_selenium/test_cases/test_send_message.py::TestSendMessage::test_send_text_message_success -v
```

### Bước 2️⃣: Đọc output từ dưới lên
```
FAILED test_send_message.py::TestSendMessage::test_send_text_message_success
test_selenium\test_cases\test_send_message.py:42: in test_send_text_message_success
    assert test_message in last_message
E   AssertionError: assert 'Hello test' in ''
    ↑ LỖI: Dòng 42, "Hello test" không có trong last_message (rỗng)
```

### Bước 3️⃣: Mở file & xem dòng code
```python
# test_send_message.py, dòng 42
assert test_message in last_message  # ← DÒNG NÀY FAIL
```

### Bước 4️⃣: Debug để xem giá trị thực
```python
# Thêm print để debug
last_message = self.message_page.get_last_message()
print(f"DEBUG: last_message = '{last_message}'")  # In ra: ''
print(f"DEBUG: test_message = '{test_message}'")  # In ra: 'Hello test'
assert test_message in last_message
```

### Bước 5️⃣: Tìm nguyên nhân
```python
# Vào message_page.py xem method get_last_message()
def get_last_message(self):
    messages = self.get_all_messages()
    if messages:
        return messages[-1]
    return ""  # ← TRẢ VỀ RỖNG vì không có message
```

### Bước 6️⃣: Fix
```python
# Thêm wait trước khi get message
assert self.message_page.wait_for_new_message(initial_count + 1)
time.sleep(1)  # Chờ message render
last_message = self.message_page.get_last_message()
assert test_message in last_message  # ✅ PASS
```

---

## 📋 CHECKLIST TRƯỚC KHI CHẠY TEST

- [ ] Backend đang chạy (http://localhost:3001)
- [ ] Frontend đang chạy (http://localhost:5173)
- [ ] Database có dữ liệu test (users, friendships)
- [ ] Chrome browser đã cài đặt
- [ ] ChromeDriver đã download
- [ ] File .env có đầy đủ config

---

## 💡 TIPS HAY

### ✅ Để test PASS:
1. Đảm bảo element tồn tại trên page
2. Wait đủ lâu cho element load (dùng WebDriverWait)
3. Check locator có đúng không
4. Verify logic trong assertion có đúng không

### 🐛 Khi test FAIL:
1. Đọc error message kỹ
2. Tìm file & dòng code trong traceback
3. Thêm `print()` hoặc `breakpoint()` để debug
4. Chạy lại test với `-v` để xem chi tiết
5. Screenshot lỗi: `driver.save_screenshot("error.png")`

### 🚀 Pro Tips:
```python
# 1. Add debug info in assertion
assert condition, f"Expected {expected} but got {actual}"

# 2. Use pytest.set_trace() to debug
import pytest
pytest.set_trace()  # Breakpoint

# 3. Print element info
element = self.find_element(locator)
print(f"Element: {element.tag_name}, text: {element.text}")

# 4. Check element visible
is_visible = element.is_displayed()
print(f"Element visible: {is_visible}")
```

---

## 🎓 TÓM TẮT

```
PASS/FAIL phụ thuộc vào:
├── assert statements (kiểm tra điều kiện)
│   ├── assert True → PASS ✅
│   └── assert False → FAIL ❌
│
├── Element operations (thao tác element)
│   ├── find_element() success → continue
│   └── find_element() timeout → FAIL ❌
│
└── Exceptions (lỗi runtime)
    ├── No exception → PASS ✅
    └── Any exception → FAIL ❌
```

**Code kiểm tra nằm ở:**
- 📄 `test_send_message.py` - Các câu lệnh `assert`
- 📄 `message_page.py` - Logic của các methods
- 📄 `base_page.py` - Tìm và thao tác element
- 📄 `locators.py` - Định nghĩa selectors

**Đọc error từ dưới lên để biết dòng code nào lỗi!** 🎯
