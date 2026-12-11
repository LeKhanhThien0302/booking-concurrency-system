'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function StaffPortalPage() {
  const {
    user,
    isReady,
    loginAsRole,
    demoBookings,
    demoResources,
    updateDemoBookingStatus,
  } = useAuth();
  const [notice, setNotice] = useState<string | null>(null);

  const pendingBookings = useMemo(
    () => demoBookings.filter((b) => b.status === 'PENDING'),
    [demoBookings],
  );
  const confirmedBookings = useMemo(
    () => demoBookings.filter((b) => b.status === 'CONFIRMED'),
    [demoBookings],
  );

  if (!isReady) {
    return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  }

  if (!user || (user.role !== 'STAFF' && user.role !== 'ADMIN')) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
          Khu vực dành cho Nhân viên
        </span>
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Bạn cần quyền Nhân viên (Staff) để truy cập
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Luồng Nhân viên cho phép duyệt đơn đang giữ chỗ, xác nhận khách đến quầy
          và giải phóng slot bị hủy.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => loginAsRole('STAFF')}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Vào nhanh với tài khoản Nhân viên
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

  function handleConfirm(id: string) {
    updateDemoBookingStatus(id, 'CONFIRMED');
    setNotice(`Đã duyệt và xác nhận check-in cho đơn #${id}.`);
  }

  function handleCancel(id: string) {
    updateDemoBookingStatus(id, 'CANCELLED');
    setNotice(`Đã hủy đơn #${id} và cộng lại chỗ trống vào khung giờ.`);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
              Luồng Nhân viên vận hành
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Bảng vận hành tại quầy
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Xử lý nhanh các đơn đang giữ chỗ (PENDING), xác nhận check-in và theo dõi tình trạng từng khung giờ.
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            Ca trực hiện tại
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {user.name}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-xs font-semibold text-amber-800">Đơn chờ duyệt (PENDING)</p>
            <p className="mt-1 text-2xl font-bold text-amber-950">
              {pendingBookings.length}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold text-emerald-800">Đã xác nhận hôm nay</p>
            <p className="mt-1 text-2xl font-bold text-emerald-950">
              {confirmedBookings.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-600">Tổng tài nguyên đang mở</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {demoResources.length}
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">
            Hàng chờ duyệt giữ chỗ ({pendingBookings.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Các đơn khách vừa đặt cần nhân viên xác nhận trước khi hết thời gian giữ chỗ.
          </p>

          <div className="mt-4 space-y-3">
            {pendingBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                Hiện không còn đơn nào đang chờ duyệt.
              </div>
            ) : (
              pendingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {booking.timeSlot?.resource?.name ?? 'Tài nguyên'}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Khách: <strong>{booking.user?.name ?? booking.userId}</strong> • SL: {booking.quantity}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      #{booking.id} • {new Date(booking.createdAt).toLocaleTimeString('vi-VN')}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirm(booking.id)}
                      className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Duyệt &amp; Check-in
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Live slot monitor */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Giám sát khung giờ</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Theo dõi nhanh mức lấp đầy của từng phòng/sân.
          </p>

          <div className="mt-4 space-y-4">
            {demoResources.map((res) => (
              <div key={res.id} className="space-y-2 border-b border-slate-100 pb-3 last:border-0">
                <p className="text-sm font-semibold text-slate-900">{res.name}</p>
                {res.timeSlots.map((slot) => {
                  const full = slot.bookedCount >= slot.totalCapacity;
                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-slate-700">
                        {new Date(slot.startTime).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        –{' '}
                        {new Date(slot.endTime).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span
                        className={`font-mono font-semibold ${
                          full ? 'text-rose-600' : 'text-teal-700'
                        }`}
                      >
                        {slot.bookedCount}/{slot.totalCapacity} (v{slot.version})
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
