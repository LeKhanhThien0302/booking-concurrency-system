# Kế hoạch công việc — Booking Concurrency System

Tài liệu này tổng hợp định hướng công nghệ và danh sách các đầu việc cần triển khai cho dự án **Booking Concurrency System**.

---

## 1. Tech Stack lựa chọn

| Mảng | Framework / Thư viện | Ngôn ngữ | Nhóm công ty thường tuyển | Lý do được ưu tiên |
| --- | --- | --- | --- | --- |
| **Frontend (`frontend/`)** | Next.js (App Router) + React + Tailwind CSS | TypeScript | Hầu hết công ty Product, Startup & Outsourcing | Dẫn đầu về nhu cầu tuyển dụng Frontend, hỗ trợ SSR/SEO tốt và hệ sinh thái lớn. |
| **Backend (`backend/`)** | Node.js + Express + Prisma ORM + Zod | TypeScript | Startup, thương mại điện tử, SaaS | Đồng nhất ngôn ngữ TypeScript với Frontend, dễ kiểm soát Transaction & Row-level Lock với PostgreSQL. |
| **Database** | PostgreSQL 16 (Docker Compose) | SQL | Phổ biến nhất cho hệ thống giao dịch | Hỗ trợ ACID Transaction, Pessimistic Lock (`SELECT ... FOR UPDATE`) và Unique Constraint mạnh mẽ. |

---

## 2. Danh sách công việc cần làm (Checklist)

### Giai đoạn 1: Khởi tạo dự án & Cấu hình môi trường
- [x] Tách cấu trúc `frontend/` (Next.js + React + TypeScript) và `backend/` (Node.js + Express + TypeScript).
- [x] Cấu hình `.gitignore`, `.editorconfig`, `.env.example` và `docker-compose.yml` cho PostgreSQL.
- [x] Tổ chức cấu trúc thư mục rõ ràng (`backend/src/{config,lib,middlewares,routes}`, `frontend/src/{app,lib}`).
- [x] Thiết lập kết nối cơ sở dữ liệu (PostgreSQL) và Prisma ORM (`backend/prisma/schema.prisma`).
- [ ] Chạy `docker compose up -d` và chạy migration lần đầu (`prisma migrate dev`).

### Giai đoạn 2: Thiết kế dữ liệu & Luồng nghiệp vụ Booking
- [ ] Thiết kế schema cơ sở dữ liệu:
  - `User` (người dùng đặt chỗ)
  - `Resource` (phòng / ghế / sân / dịch vụ cần đặt)
  - `TimeSlot` hoặc `Inventory` (khung giờ / số lượng còn trống)
  - `Booking` (đơn đặt chỗ với trạng thái: `PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`)
- [ ] Định nghĩa ràng buộc toàn vẹn dữ liệu ở mức DB (unique constraint, foreign key, index).
- [ ] Viết seed data mẫu để dễ kiểm thử.

### Giai đoạn 3: Xử lý Concurrency (Trọng tâm dự án)
- [ ] Triển khai cơ chế chống đặt trùng (**Double Booking / Race Condition**):
  - **Cách 1 (Database):** Transaction kết hợp Pessimistic Lock (`SELECT ... FOR UPDATE`) hoặc Optimistic Lock (`version` column).
  - **Cách 2 (Mở rộng):** Redis Distributed Lock / giữ chỗ tạm thời (Hold TTL, ví dụ 5–10 phút).
- [ ] Hỗ trợ **Idempotency Key** cho API tạo booking để tránh tạo trùng khi client retry hoặc double-click.
- [ ] Xử lý tự động giải phóng chỗ khi hết thời gian giữ chỗ (`EXPIRED`).
- [ ] Chuẩn hóa mã lỗi trả về khi xảy ra tranh chấp (ví dụ: `409 Conflict`).

### Giai đoạn 4: Xây dựng API (Next.js Route Handlers / Server Actions)
- [ ] `GET /api/resources` — Lấy danh sách tài nguyên và trạng thái còn trống.
- [ ] `POST /api/bookings` — Tạo yêu cầu đặt chỗ (có xử lý concurrency).
- [ ] `POST /api/bookings/[id]/confirm` — Xác nhận đặt chỗ.
- [ ] `POST /api/bookings/[id]/cancel` — Hủy đặt chỗ và hoàn trả slot trống.
- [ ] `GET /api/bookings` — Lấy danh sách lịch sử đặt chỗ của người dùng.
- [ ] Validate dữ liệu đầu vào bằng `zod`.

### Giai đoạn 5: Xây dựng giao diện người dùng (React + Next.js)
- [ ] Trang danh sách tài nguyên / khung giờ (tận dụng SSR của Next.js để tối ưu tốc độ tải & SEO).
- [ ] Trang chi tiết & form đặt chỗ:
  - Hiển thị trạng thái slot (Còn trống / Đang giữ / Đã đặt).
  - Khóa nút bấm khi đang gửi request để tránh double-submit.
  - Hiển thị thông báo rõ ràng khi có người khác đặt trước (`409 Conflict`).
- [ ] Trang quản lý / lịch sử đặt chỗ (xem trạng thái, xác nhận hoặc hủy).
- [ ] Tối ưu trải nghiệm người dùng (loading state, error boundary, responsive).

### Giai đoạn 6: Kiểm thử Concurrency & Hiệu năng
- [ ] Viết script mô phỏng **N người dùng đặt cùng 1 slot tại cùng 1 thời điểm** (ví dụ 50–100 concurrent requests).
- [ ] Xác minh chỉ duy nhất **1 request thành công**, các request còn lại nhận lỗi hợp lệ và không xảy ra overbooking.
- [ ] Ghi lại kết quả test (thời gian phản hồi, tỷ lệ thành công/tranh chấp) để đưa vào tài liệu dự án.

### Giai đoạn 7: Hoàn thiện tài liệu & Triển khai
- [ ] Cập nhật `README.md` (mô tả bài toán concurrency, sơ đồ luồng xử lý, hướng dẫn chạy local và kết quả test).
- [ ] Deploy ứng dụng lên Vercel (hoặc nền tảng tương tự) kèm database cloud.
- [ ] Kiểm tra lại toàn bộ luồng trên môi trường production.
