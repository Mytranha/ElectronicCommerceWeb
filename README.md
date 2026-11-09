# V-CraftHub — E-Commerce Website (CO3027)

Hệ thống thương mại điện tử sản phẩm thủ công mỹ nghệ & OCOP Việt Nam sử dụng React + Vite, Express, Prisma và SQLite.

## Requirements
- Node.js 20+
- npm

## Setup
1. Cài đặt dependencies ở thư mục gốc: `npm install`
2. Cài đặt dependencies cho 2 nhánh: `npm --prefix backend install` và `npm --prefix frontend install`
3. Copy `backend/.env.example` thành `backend/.env` (giữ nguyên `DATABASE_URL="file:./dev.db"`).
4. Khởi tạo Database và nạp dữ liệu mẫu (Seed): `npm --prefix backend run db:setup`
5. Chạy toàn bộ hệ thống từ thư mục gốc: `npm run dev`

Frontend: http://localhost:5173  
API health check: http://localhost:5000/api/v1/health