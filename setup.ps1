# WAG Social Network Testing - Auto Setup Script
# Chạy script này bằng PowerShell với quyền Administrator

Write-Host "=== WAG Social Network Testing - Auto Setup ===" -ForegroundColor Green
Write-Host "Nhóm WAG - Kiểm thử và Đảm bảo Chất lượng Phần mềm" -ForegroundColor Yellow
Write-Host ""

# Kiểm tra Node.js
Write-Host "Kiểm tra Node.js..." -ForegroundColor Blue
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js chưa được cài đặt!" -ForegroundColor Red
    Write-Host "   Vui lòng tải và cài đặt Node.js từ: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Kiểm tra MySQL
Write-Host "Kiểm tra MySQL..." -ForegroundColor Blue
try {
    $mysqlVersion = mysql --version
    Write-Host "✅ MySQL đã được cài đặt: $mysqlVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ MySQL chưa được cài đặt!" -ForegroundColor Red  
    Write-Host "   Vui lòng tải và cài đặt MySQL từ: https://dev.mysql.com/downloads/" -ForegroundColor Yellow
    exit 1
}

# Cài đặt dependencies
Write-Host ""
Write-Host "Cài đặt dependencies..." -ForegroundColor Blue

Write-Host "Installing root dependencies..." -ForegroundColor Yellow
npm install

Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
Set-Location ..

Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow  
Set-Location frontend
npm install
Set-Location ..

Write-Host "✅ Dependencies đã được cài đặt!" -ForegroundColor Green

# Tạo database
Write-Host ""
Write-Host "Setup Database..." -ForegroundColor Blue
Write-Host "⚠️  Bạn cần tạo database MySQL với tên: project_nodejs" -ForegroundColor Yellow
Write-Host "   Chạy lệnh sau trong MySQL:" -ForegroundColor Yellow
Write-Host "   CREATE DATABASE project_nodejs;" -ForegroundColor Cyan

$createDB = Read-Host "Bạn đã tạo database 'project_nodejs' chưa? (y/n)"
if ($createDB -eq "y" -or $createDB -eq "Y") {
    Write-Host "Chạy migrations..." -ForegroundColor Blue
    Set-Location backend
    npx sequelize-cli db:migrate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database migration thành công!" -ForegroundColor Green
        
        # Setup initial data
        Write-Host "Setup initial data..." -ForegroundColor Blue
        
        # Roles
        node -e "const db = require('./src/models'); db.Role.bulkCreate([{id: 1, role_name: 'user'}, {id: 2, role_name: 'admin'}]).then(() => { console.log('✅ Roles created!'); process.exit(0); }).catch(err => { console.error('❌ Error:', err.message); process.exit(1); });"
        
        # Genders  
        node -e "const db = require('./src/models'); db.Gender.bulkCreate([{id: 1, gender_name: 'Nam'}, {id: 2, gender_name: 'Nữ'}, {id: 3, gender_name: 'Khác'}]).then(() => { console.log('✅ Genders created!'); process.exit(0); }).catch(err => { console.error('❌ Error:', err.message); process.exit(1); });"
        
        # Status Friendship
        node -e "const db = require('./src/models'); db.StatusFriendship.bulkCreate([{id: 1, status_name: 'pending'}, {id: 2, status_name: 'accepted'}, {id: 3, status_name: 'rejected'}]).then(() => { console.log('✅ Status created!'); process.exit(0); }).catch(err => { console.error('❌ Error:', err.message); process.exit(1); });"
        
        Write-Host "✅ Initial data setup completed!" -ForegroundColor Green
    } else {
        Write-Host "❌ Migration failed! Kiểm tra kết nối database." -ForegroundColor Red
        exit 1
    }
    Set-Location ..
} else {
    Write-Host "⚠️  Hãy tạo database trước khi tiếp tục." -ForegroundColor Yellow
    exit 1
}

# Tạo thư mục upload
Write-Host ""
Write-Host "Tạo thư mục upload..." -ForegroundColor Blue
$uploadPath = "backend\src\public\upload"
if (!(Test-Path $uploadPath)) {
    New-Item -ItemType Directory -Path $uploadPath -Force
    Write-Host "✅ Thư mục upload đã được tạo!" -ForegroundColor Green
} else {
    Write-Host "✅ Thư mục upload đã tồn tại!" -ForegroundColor Green
}

# Hoàn thành
Write-Host ""
Write-Host "🎉 Setup hoàn tất!" -ForegroundColor Green
Write-Host ""
Write-Host "=== Chạy ứng dụng ===" -ForegroundColor Yellow
Write-Host "Mở 2 terminal và chạy:" -ForegroundColor White
Write-Host "Terminal 1: cd backend && npm start" -ForegroundColor Cyan
Write-Host "Terminal 2: cd frontend && npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Hoặc chạy cùng lúc: npm run dev" -ForegroundColor Magenta
Write-Host ""
Write-Host "Truy cập: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Happy Testing! 🧪✨" -ForegroundColor Yellow