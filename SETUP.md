# 🚀 Quick Setup Guide - WAG Social Network Testing

## Hướng dẫn Setup nhanh cho nhóm WAG

### 📋 Prerequisites (Yêu cầu tiên quyết)

1. **Node.js** >= 16.x
2. **MySQL** >= 8.0  
3. **Git**
4. **Code Editor** (VS Code khuyến nghị)

### ⚡ Quick Start (5 phút)

```powershell
# 1. Clone project
git clone https://github.com/cuthanhcam/WAG-Social-Network-Testing.git
cd WAG-Social-Network-Testing

# 2. Setup Backend
cd backend
npm install

# 3. Setup Frontend  
cd ../frontend
npm install

# 4. Tạo Database MySQL
mysql -u root -p
CREATE DATABASE project_nodejs;
EXIT;

# 5. Chạy Migration
cd ../backend
npx sequelize-cli db:migrate

# 6. Setup initial data
node -e "const db = require('./src/models'); db.Role.bulkCreate([{id: 1, role_name: 'user'}, {id: 2, role_name: 'admin'}]).then(() => { console.log('Roles created!'); process.exit(0); });"

node -e "const db = require('./src/models'); db.Gender.bulkCreate([{id: 1, gender_name: 'Nam'}, {id: 2, gender_name: 'Nữ'}, {id: 3, gender_name: 'Khác'}]).then(() => { console.log('Genders created!'); process.exit(0); });"

node -e "const db = require('./src/models'); db.StatusFriendship.bulkCreate([{id: 1, status_name: 'pending'}, {id: 2, status_name: 'accepted'}, {id: 3, status_name: 'rejected'}]).then(() => { console.log('Status created!'); process.exit(0); });"
```

### 🏃‍♂️ Chạy ứng dụng

**Terminal 1 (Backend):**
```powershell
cd backend
npm start
```

**Terminal 2 (Frontend):**
```powershell  
cd frontend
npm run dev
```

### 🌐 Truy cập

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api

### ✅ Kiểm tra

1. Mở http://localhost:5173
2. Tạo tài khoản mới
3. Đăng nhập thành công
4. Tạo bài viết đầu tiên

### 🧪 Chạy Tests

**Backend Unit Tests:**
```powershell
cd backend
npm test
```

**Selenium Automation Tests (UI Testing):**
```powershell
cd tests
pip install -r requirements.txt
pytest selenium/test_cases/ -v
```

📖 **Xem hướng dẫn chi tiết:** [`tests/QUICKSTART.md`](tests/QUICKSTART.md)

### ❗ Troubleshooting

**Lỗi Database Connection:**
```
Error: ER_ACCESS_DENIED_ERROR
```
→ Kiểm tra username/password trong `backend/src/config/config.json`

**Port đã sử dụng:**
```powershell
# Kill process trên port 3001
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Node modules error:**
```powershell
# Xóa và cài lại
rm -rf node_modules package-lock.json
npm install
```

---

**Ready to test! 🧪** 

Xem file README.md chính để biết thêm chi tiết.