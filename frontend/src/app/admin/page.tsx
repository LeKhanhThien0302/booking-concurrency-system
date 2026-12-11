'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ROLE_META, useAuth } from '@/context/AuthContext';

export default function AdminPortalPage() {
  const {
    user,
    allUsers,
    isReady,
    loginAsRole,
    demoResources,
    demoBookings,
    addDemoResource,
  } = useAuth();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Phòng họp');
  const [location, setLocation] = useState('');
  const [priceLabel, setPriceLabel] = useState('300.000đ / giờ');
  const [capacity, setCapacity] = useState(6);
  const [description, setDescription] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const metrics = useMemo(() => {
    let totalSeats = 0;
    let bookedSeats = 0;
    demoResources.forEach((r) =>
      r.timeSlots.forEach((s) => {
        totalSeats += s.totalCapacity;
        bookedSeats += s.bookedCount;
      }),
    );
    const occupancy = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0;
    return {
      resources: demoResources.length,
      occupancy,
      bookings: demoBookings.length,
      users: allUsers.length,
    };
  }, [demoResources, demoBookings, allUsers]);

  if (!isReady) {
    return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          Khu vực Quản trị viên (Admin)
        </span>
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Chỉ Quản trị viên mới có quyền truy cập trang này
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Luồng Admin cho phép tạo mới tài nguyên, cấu hình sức chứa và quản lý
          phân quyền toàn hệ thống.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => loginAsRole('ADMIN')}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Vào nhanh với tài khoản Admin
          </button>
          <Link
            href="/login"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tới trang Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  function handleCreateResource(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addDemoResource({
      name: name.trim(),
      category,
      location: location.trim() || 'Tầng 1 • Khu Trung tâm',
      priceLabel: priceLabel.trim() || '250.000đ / giờ',
      capacity: Number(capacity) || 4,
      description:
        description.trim() || 'Tài nguyên mới được khởi tạo từ bảng điều khiển Admin.',
    });
    setSavedMsg(`Đã thêm tài nguyên "${name.trim()}" và mở khung giờ mặc định.`);
    setName('');
    setLocation('');
    setDescription('');
  }

  return (
    <div className="space-y-6">
      {/* Header + KPIs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
              Luồng Quản trị viên (Admin)
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Bảng điều khiển quản trị hệ thống
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Quản lý tài nguyên, theo dõi công suất sử dụng và kiểm soát phân quyền tài khoản.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Tổng tài nguyên</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.resources}</p>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
            <p className="text-xs font-semibold text-teal-800">Tỷ lệ lấp đầy</p>
            <p className="mt-1 text-2xl font-bold text-teal-950">{metrics.occupancy}%</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Tổng đơn đặt chỗ</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.bookings}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Tài khoản hệ thống</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{metrics.users}</p>
          </div>
        </div>
      </section>

      {savedMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span>{savedMsg}</span>
          <button
            type="button"
            onClick={() => setSavedMsg(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create Resource Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Thêm tài nguyên mới</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tài nguyên mới sẽ hiển thị ngay trên trang Đặt chỗ của người dùng.
          </p>

          <form onSubmit={handleCreateResource} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="res-name" className="block text-xs font-semibold text-slate-700">
                Tên phòng / sân / dịch vụ
              </label>
              <input
                id="res-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Phòng hội thảo tầng 5"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="res-cat" className="block text-xs font-semibold text-slate-700">
                  Danh mục
                </label>
                <select
                  id="res-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="Phòng họp">Phòng họp</option>
                  <option value="Thể thao">Thể thao</option>
                  <option value="Không gian làm việc">Không gian làm việc</option>
                </select>
              </div>

              <div>
                <label htmlFor="res-cap" className="block text-xs font-semibold text-slate-700">
                  Sức chứa
                </label>
                <input
                  id="res-cap"
                  type="number"
                  min={1}
                  max={100}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="res-loc" className="block text-xs font-semibold text-slate-700">
                  Vị trí
                </label>
                <input
                  id="res-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Tầng 5 • Khu B"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="res-price" className="block text-xs font-semibold text-slate-700">
                  Đơn giá hiển thị
                </label>
                <input
                  id="res-price"
                  type="text"
                  value={priceLabel}
                  onChange={(e) => setPriceLabel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="res-desc" className="block text-xs font-semibold text-slate-700">
                Mô tả ngắn
              </label>
              <textarea
                id="res-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Trang thiết bị, tiện ích đi kèm..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Tạo tài nguyên
            </button>
          </form>
        </section>

        {/* Users & Roles Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">
            Quản lý tài khoản &amp; phân quyền ({allUsers.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Danh sách toàn bộ tài khoản thuộc 3 luồng Người dùng, Nhân viên và Quản trị viên.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Họ tên</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5">Vai trò</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allUsers.map((account) => (
                  <tr key={account.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {account.name}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                      {account.email}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_META[account.role].badgeClass}`}
                      >
                        {ROLE_META[account.role].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
