export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wider text-blue-600">
          Next.js + Express + Prisma + PostgreSQL
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Booking Concurrency System
        </h1>
        <p className="mt-4 text-slate-600">
          Khung Frontend (Next.js App Router + TypeScript + Tailwind CSS) và
          Backend (Node.js + Express + TypeScript + Prisma) đã sẵn sàng để phát
          triển các tính năng đặt chỗ và xử lý đồng thời.
        </p>
      </div>
    </main>
  );
}
