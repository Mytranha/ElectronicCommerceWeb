# V-CraftHub — E-Commerce Website (CO3027)

Hệ thống thương mại điện tử sản phẩm thủ công mỹ nghệ & OCOP Việt Nam sử dụng React + Vite, Express, Prisma và SQLite.

## Requirements
- Node.js 20+
- npm

## Setup Instructions

1. **Cài đặt dependencies cho Backend & Frontend:**
   - Cài backend: `npm --prefix backend install`
   - Cài frontend: `npm --prefix frontend install`

2. **Cấu hình môi trường:**
   - Đảm bảo file `backend/.env` tồn tại với nội dung: `DATABASE_URL="file:./dev.db"`

3. **Khởi tạo Database & Nạp dữ liệu mẫu (Seed 38 sản phẩm OCOP):**
   - Chạy lệnh: `npm --prefix backend run db:setup`

4. **Khởi chạy hệ thống:**
   - **Chạy Backend:** `cd backend && npm start` (hoặc `npm run dev`)
   - **Chạy Frontend (mở tab terminal mới):** `cd frontend && npm run dev`

## Access Links
- **Frontend UI:** http://localhost:5173  
- **API Health Check:** http://localhost:5000/api/v1/health