# 🌐 WAG Social Network Testing Project

**Dự án Kiểm thử và Đảm bảo Chất lượng Phần mềm - Nhóm WAG**

Ứng dụng mạng xã hội full-stack được phát triển để phục vụ cho môn học **Kiểm thử và Đảm bảo Chất lượng Phần mềm**. Project sử dụng React (Frontend) và Node.js/Express (Backend), với MySQL database và Socket.IO cho real-time chat.

**🎯 Mục tiêu:** Áp dụng các kỹ thuật kiểm thử phần mềm, đảm bảo chất lượng và độ tin cậy của hệ thống.

## 👥 Thông tin Nhóm WAG

**Tên nhóm:** WAG  
**Môn học:** Kiểm thử và Đảm bảo Chất lượng Phần mềm  

### 🎯 Mục tiêu Kiểm thử

- **Unit Testing:** Kiểm thử từng module/function riêng lẻ
- **Integration Testing:** Kiểm thử tích hợp giữa các module  
- **System Testing:** Kiểm thử toàn hệ thống
- **User Acceptance Testing:** Kiểm thử chấp nhận người dùng
- **Performance Testing:** Kiểm thử hiệu năng và tải
- **Security Testing:** Kiểm thử bảo mật
- **API Testing:** Kiểm thử REST API endpoints
- **UI/UX Testing:** Kiểm thử giao diện người dùng

### 📊 Kế hoạch Kiểm thử

1. **Phase 1:** Setup môi trường kiểm thử và Unit Testing
2. **Phase 2:** Integration Testing và API Testing  
3. **Phase 3:** System Testing và Performance Testing
4. **Phase 4:** Security Testing và User Acceptance Testing
5. **Phase 5:** Bug fixing và Regression Testing
6. **Phase 6:** Final Testing và Documentation

---

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt](#-cài-đặt)
- [Cấu hình Database](#-cấu-hình-database)
- [Chạy ứng dụng](#-chạy-ứng-dụng)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [API Endpoints](#-api-endpoints)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Tính năng

### 🔐 Authentication
- Đăng ký/Đăng nhập tài khoản
- JWT Authentication
- Cookie-based session management

### 📝 Posts & Content
- Tạo, sửa, xóa bài viết
- Upload ảnh đính kèm
- Comment bài viết
- React/Like bài viết
- Newsfeed trang chủ

### 👥 Social Features
- Gửi/Nhận lời mời kết bạn
- Accept/Reject friend requests
- Xem danh sách bạn bè
- Follow/Unfollow users (độc lập với friendship)
- Xem profile người dùng

### 💬 Real-time Chat
- Nhắn tin real-time với Socket.IO
- Gửi ảnh trong chat
- Thông báo tin nhắn mới
- Auto-open chat khi nhận tin nhắn
- Visual indicator cho tin nhắn chưa đọc

### 🔔 Notifications
- Thông báo lời mời kết bạn
- Thông báo tin nhắn mới (real-time)
- Badge counter

---

## 🛠 Công nghệ sử dụng

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM cho MySQL
- **MySQL** - Database
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Multer** - File upload
- **Jest** - Testing framework

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Redux** - State management
- **React Router v7** - Routing
- **Ant Design** - UI component library
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time client
- **SCSS** - Styling
- **React Toastify** - Notifications

---

## 💻 Yêu cầu hệ thống

Trước khi bắt đầu, đảm bảo bạn đã cài đặt:

- **Node.js** >= 16.x (khuyến nghị 18.x hoặc cao hơn)
- **npm** >= 8.x hoặc **yarn** >= 1.22.x
- **MySQL** >= 8.0
- **Git** (để clone project)

### Kiểm tra phiên bản:
```bash
node --version
npm --version
mysql --version
```

---

## 📦 Cài đặt

### 1. Clone repository
```bash
git clone https://github.com/cuthanhcam/WAG-Social-Network-Testing.git
cd WAG-Social-Network-Testing
```

### 2. Cài đặt Backend
```bash
cd backend
npm install
```

### 3. Cài đặt Frontend
```bash
cd ../frontend
npm install
```

---

## 🗄 Cấu hình Database

### 1. Tạo Database MySQL
```bash
# Đăng nhập vào MySQL
mysql -u root -p

# Tạo database
CREATE DATABASE project_nodejs;
EXIT;
```

### 2. Cấu hình Database Connection

Mở file `backend/src/config/config.json` và cập nhật thông tin:

```json
{
  "development": {
    "username": "root",          // MySQL username của bạn
    "password": "your_password", // MySQL password của bạn
    "database": "project_nodejs",
    "host": "127.0.0.1",
    "dialect": "mysql",
    "logging": false
  }
}
```

### 3. Chạy Migrations

Tạo các bảng trong database:

```bash
cd backend
npx sequelize-cli db:migrate
```

Bạn sẽ thấy output như:
```
== 20250314024334-create-user: migrating =======
== 20250314024334-create-user: migrated (0.123s)
== 20250314024335-create-post: migrating =======
...
```

### 4. (Optional) Seed dữ liệu mẫu

```bash
npx sequelize-cli db:seed:all
```

### 5. Setup Roles và Gender mặc định

```bash
# Tạo roles mặc định
node -e "const db = require('./src/models'); db.Role.bulkCreate([{id: 1, role_name: 'user'}, {id: 2, role_name: 'admin'}]).then(() => { console.log('Roles created!'); process.exit(0); });"

# Tạo gender mặc định  
node -e "const db = require('./src/models'); db.Gender.bulkCreate([{id: 1, gender_name: 'Nam'}, {id: 2, gender_name: 'Nữ'}, {id: 3, gender_name: 'Khác'}]).then(() => { console.log('Genders created!'); process.exit(0); });"

# Tạo status friendship mặc định
node -e "const db = require('./src/models'); db.StatusFriendship.bulkCreate([{id: 1, status_name: 'pending'}, {id: 2, status_name: 'accepted'}, {id: 3, status_name: 'rejected'}]).then(() => { console.log('Status created!'); process.exit(0); });"
```

---

## 🚀 Chạy ứng dụng

### 🔧 Thiết lập Environment Variables (Optional)

Tạo file `.env` trong thư mục `backend` (nếu cần):
```bash
# backend/.env
PORT=3001
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### Development Mode

**Lưu ý:** Cần chạy 2 terminal riêng biệt cho Backend và Frontend

#### 1. Chạy Backend (Terminal 1)
```powershell
# Mở PowerShell tại thư mục gốc
cd backend
npm start
```

**Output mong muốn:**
```
Server is running on port 3001
Connection has been established successfully.
Socket.IO server is running
```

Server sẽ chạy tại: http://localhost:3001

#### 2. Chạy Frontend (Terminal 2)  
```powershell  
# Mở PowerShell terminal thứ 2
cd frontend
npm run dev
```

**Output mong muốn:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Frontend sẽ chạy tại: http://localhost:5173

### 3. Truy cập ứng dụng

Mở trình duyệt và truy cập:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api
- **API Documentation:** http://localhost:3001/api-docs (nếu có Swagger)

### 4. Kiểm tra kết nối

- Kiểm tra Backend: Truy cập http://localhost:3001/api/user/test
- Kiểm tra Database: Xem tables đã được tạo trong MySQL Workbench  
- Kiểm tra Socket.IO: Mở Developer Tools → Network → WS để xem WebSocket connections

---

## 📁 Cấu trúc dự án

```
WAG-Social-Network-Testing/
├── backend/                     # Backend Node.js
│   ├── src/
│   │   ├── config/              # Database config
│   │   ├── controller/          # Controllers
│   │   ├── middleware/          # Auth & upload middleware
│   │   ├── migrations/          # Database migrations
│   │   ├── models/              # Sequelize models
│   │   ├── routes/              # API routes
│   │   ├── services/            # Business logic
│   │   ├── utils/               # Socket.IO & helpers
│   │   └── index.js             # Entry point
│   ├── package.json
│   └── jest.config.js           # Testing config
│
├── frontend/                    # Frontend React
│   ├── src/
│   │   ├── assets/              # Images & static files
│   │   ├── components/          # React components
│   │   ├── pages/               # Page components
│   │   ├── routes/              # Route config
│   │   ├── service/             # API services
│   │   ├── store/               # Redux store
│   │   ├── utils/               # Socket & helpers
│   │   ├── App.jsx              # Main App
│   │   └── index.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore                   # Git ignore rules
└── README.md                    # Project documentation
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/user/register` - Đăng ký tài khoản
- `POST /api/user/login` - Đăng nhập
- `POST /api/user/logout` - Đăng xuất
- `GET /api/user/me` - Lấy thông tin user hiện tại

### Posts
- `GET /api/post/` - Lấy tất cả bài viết (newsfeed)
- `POST /api/post/add-new-post` - Tạo bài viết mới
- `PUT /api/post/update-post` - Cập nhật bài viết
- `DELETE /api/post/delete-post/:id` - Xóa bài viết
- `POST /api/post/add-comment` - Comment bài viết
- `POST /api/post/toggle-reaction` - Like/Unlike bài viết

### Friends
- `GET /api/user/friend-list` - Lấy danh sách bạn bè
- `POST /api/user/addfriend` - Gửi lời mời kết bạn
- `POST /api/user/acceptRequestAddFriend` - Chấp nhận lời mời
- `POST /api/user/rejectRequestAddFriend` - Từ chối/Hủy kết bạn
- `GET /api/user/get-notify-request-friend` - Lấy thông báo kết bạn

### Follow System
- `POST /api/user/follow` - Follow user
- `POST /api/user/unfollow` - Unfollow user
- `GET /api/user/check-follow-status` - Kiểm tra trạng thái follow/friend
- `GET /api/user/follower-count` - Đếm số followers

### User Profile
- `GET /api/user/:id` - Lấy thông tin user theo ID
- `PUT /api/user/update-profile` - Cập nhật profile
- `GET /api/user/search` - Tìm kiếm user theo tên

---

## 🎨 Giao diện

### Cyber/Tech Theme
Ứng dụng sử dụng thiết kế **Futuristic Cyber** với:

#### Login Page (Cyan Theme)
- Dark background với animated grid
- Electric sweep effects
- Rotating logo border với cyan glow
- Shimmer text animation
- Circuit board decoration
- Glass morphism inputs

#### Register Page (Purple Theme)
- Tương tự Login nhưng màu purple
- Reverse layout (form bên trái)
- Gradient buttons với ripple effect

### Features UI
- Real-time chat với highlight khi có tin nhắn chưa đọc
- Badge notifications
- Smooth transitions và animations
- Responsive design

---

## 🧪 Testing & Quality Assurance

### 🔬 Các loại kiểm thử được thực hiện

#### Unit Testing
```powershell
cd backend
npm test
```

#### Test Coverage
```powershell
npm run test:coverage
```

#### Integration Testing
```powershell 
npm run test:integration
```

#### API Testing với Postman/Newman
```powershell
# Cài đặt Newman (nếu chưa có)
npm install -g newman

# Chạy Postman Collection
newman run tests/postman/WAG-Social-Network.postman_collection.json
```

#### Performance Testing với Artillery
```powershell
# Cài đặt Artillery
npm install -g artillery

# Chạy load test
artillery run tests/performance/load-test.yml
```

#### Security Testing
```powershell
# Audit dependencies
npm audit

# Kiểm tra vulnerabilities
npm install -g snyk
snyk test
```

### 📊 Test Reports

Test reports sẽ được tạo trong thư mục:
- `backend/coverage/` - Coverage reports
- `backend/test-results/` - Unit test results  
- `tests/reports/` - Integration & API test reports

### 🔧 Testing Tools được sử dụng

**Backend Testing:**
- **Jest** - Unit testing framework
- **Supertest** - HTTP API testing
- **Artillery** - Performance testing
- **ESLint** - Code quality
- **Snyk** - Security vulnerability scanning

**Frontend Testing:**
- **Vitest** - Unit testing for Vite projects
- **React Testing Library** - Component testing
- **Cypress** - E2E testing
- **Lighthouse** - Performance audit

**Database Testing:**
- **Sequelize** - ORM testing
- **MySQL Test Database** - Isolated test environment

---

## 🔧 Troubleshooting

### 1. Lỗi kết nối Database
```
Error: ER_ACCESS_DENIED_ERROR
```
**Giải pháp:**
- Kiểm tra username/password trong `config/config.json`
- Đảm bảo MySQL service đang chạy
- Kiểm tra database đã được tạo

### 2. Port đã được sử dụng
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Giải pháp:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3001 | xargs kill -9
```

### 3. Lỗi Migration
```
ERROR: Table 'social_network.Users' doesn't exist
```
**Giải pháp:**
```bash
# Reset database
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
```

### 4. Frontend không kết nối Backend
**Giải pháp:**
- Kiểm tra Backend đang chạy tại port 3001
- Kiểm tra CORS settings trong `BE_Social_Network/src/index.js`
- Xóa cache browser (Ctrl+Shift+R)

### 5. Socket.IO không hoạt động
**Giải pháp:**
- Restart cả Backend và Frontend
- Kiểm tra console log trong browser DevTools
- Đảm bảo user đã đăng nhập (có access_token)

### 6. Upload ảnh lỗi
**Giải pháp:**
```bash
# Tạo thư mục upload nếu chưa có
cd backend/src/public
mkdir upload
```

---

## 📝 Tài khoản Test

Sau khi seed database, bạn có thể dùng:

```
Username: test1
Password: password123
```

Hoặc tạo tài khoản mới qua trang Register.

---

## 🤝 Đóng góp

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

---

## 📄 License

Dự án này được phát triển cho mục đích học tập.

---

## 👥 Liên hệ

Nếu có vấn đề, vui lòng tạo issue trên GitHub hoặc liên hệ qua email.

---

## 🎯 Testing Roadmap

### Phase 1: Foundation Testing (Tuần 1-2)
- [ ] Setup testing environment
- [ ] Unit testing cho core functions
- [ ] Database connection testing
- [ ] API endpoint testing

### Phase 2: Integration Testing (Tuần 3-4)  
- [ ] Authentication flow testing
- [ ] CRUD operations testing
- [ ] Socket.IO integration testing
- [ ] File upload testing

### Phase 3: System Testing (Tuần 5-6)
- [ ] End-to-end user scenarios
- [ ] Cross-browser compatibility
- [ ] Performance testing
- [ ] Load testing

### Phase 4: Security & Quality (Tuần 7-8)
- [ ] Security vulnerability testing
- [ ] Input validation testing  
- [ ] SQL injection testing
- [ ] Code quality analysis

### Phase 5: User Acceptance Testing (Tuần 9-10)
- [ ] User interface testing
- [ ] Usability testing
- [ ] Accessibility testing
- [ ] Final bug fixes

## 📋 Testing Checklist

- [ ] **Backend Unit Tests** (>80% coverage)
- [ ] **Frontend Component Tests** (>70% coverage)  
- [ ] **API Integration Tests** (All endpoints)
- [ ] **Database Tests** (CRUD operations)
- [ ] **Security Tests** (Authentication, Authorization)
- [ ] **Performance Tests** (Load, Stress)
- [ ] **E2E Tests** (Critical user flows)
- [ ] **Cross-browser Tests** (Chrome, Firefox, Edge)

---

## 👥 Liên hệ Nhóm WAG

**Repository:** https://github.com/cuthanhcam/WAG-Social-Network-Testing  
**Môn học:** Kiểm thử và Đảm bảo Chất lượng Phần mềm  

Nếu có vấn đề về project, vui lòng tạo issue trên GitHub hoặc liên hệ qua email.

---

## 📄 License

Dự án này được phát triển cho mục đích học tập - Nhóm WAG.

---

**Happy Testing! 🧪✨**

