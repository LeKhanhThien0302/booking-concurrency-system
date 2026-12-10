# Booking Concurrency System

Hệ thống đặt chỗ xử lý đồng thời (concurrency) tách riêng **Frontend** và **Backend**:

- **Frontend (`frontend/`)**: Next.js (App Router) + React + TypeScript + Tailwind CSS
- **Backend (`backend/`)**: Node.js + Express + TypeScript + Prisma ORM + Zod
- **Database**: PostgreSQL 16 (chạy qua Docker Compose)

## Cấu trúc thư mục

```text
.
├── backend/                # Node.js + Express + TypeScript + Prisma
│   ├── prisma/schema.prisma
│   └── src/
│       ├── config/env.ts
│       ├── lib/prisma.ts
│       ├── middlewares/errorHandler.ts
│       ├── routes/health.route.ts
│       ├── app.ts
│       └── server.ts
├── frontend/               # Next.js App Router + React + TypeScript + Tailwind
│   └── src/
│       ├── app/
│       └── lib/api.ts
├── docs/TODO.md            # Kế hoạch và checklist công việc
├── docker-compose.yml      # PostgreSQL 16
└── package.json            # Script tiện ích ở thư mục gốc
```

## Hướng dẫn chạy local

### 1. Khởi chạy PostgreSQL
```powershell
npm run db:up
```

### 2. Chạy migration & khởi chạy Backend (`http://localhost:4000`)
```powershell
npm --prefix backend run prisma:migrate
npm run dev:backend
```

Kiểm tra nhanh backend: `GET http://localhost:4000/api/health`

### 3. Khởi chạy Frontend (`http://localhost:3000`)
```powershell
npm run dev:frontend
```
