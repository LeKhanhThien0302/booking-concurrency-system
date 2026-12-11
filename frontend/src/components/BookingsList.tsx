'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { bookingApi } from '@/lib/api';
import type { BookingItem, BookingStatus } from '@/types/booking';

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  EXPIRED: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Đang giữ chỗ',
  CONFIRMED: 'Đã xác nhận',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
};

export function BookingsList() {
  const { user, demoBookings, updateDemoBookingStatus } = useAuth();

  const [apiBookings, setApiBookings] = useState<BookingItem[] | null>(null);
  const [usingDemo, setUsingDemo] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingApi.getBookings(
        user?.role === 'USER' ? user.id : undefined,
      );
      setApiBookings(data);
      setUsingDemo(false);
    } catch {
      setApiBookings(null);
      setUsingDemo(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const rawBookings = usingDemo ? demoBookings : (apiBookings ?? []);
  const scopedBookings =
    user?.role === 'USER'
      ? rawBookings.filter((b) => b.userId === user.id)
      : rawBookings;

  const visibleBookings =
    statusFilter === 'ALL'
      ? scopedBookings
      : scopedBookings.filter((item) => item.status === statusFilter);

  async function handleAction(bookingId: string, action: 'confirm' | 'cancel') {
    setBusyBookingId(bookingId);
    setMessage(null);

    if (usingDemo) {
      updateDemoBookingStatus(
        bookingId,
        action === 'confirm' ? 'CONFIRMED' : 'CANCELLED',
      );
      setMessage(
        action === 'confirm'
          ? `Đã xác nhận đơn ${bookingId}.`
          : `Đã hủy đơn ${bookingId} và hoàn trả chỗ trống.`,
      );
      setBusyBookingId(null);
      return;
    }

    try {
      if (action === 'confirm') {
        await bookingApi.confirmBooking(bookingId);
        setMessage(`Đã xác nhận đơn ${bookingId}.`);
      } else {
        await bookingApi.cancelBooking(bookingId);
        setMessage(`Đã hủy đơn ${bookingId} và hoàn trả chỗ trống.`);
      }
      await loadBookings();
    } finally {
      setBusyBookingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === 'USER' ? 'Lịch sử đặt chỗ của tôi' : 'Danh sách đơn đặt chỗ'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi trạng thái giữ chỗ và thao tác xác nhận hoặc hủy đơn để giải phóng slot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab === 'ALL' ? 'Tất cả' : STATUS_LABELS[tab]}
              </button>
            ),
          )}
        </div>
      </div>

      {!user && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
          <span>Đăng nhập để xem đúng lịch sử đơn đặt chỗ theo tài khoản của bạn.</span>
          <Link
            href="/login"
            className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Đăng nhập
          </Link>
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      {loading && visibleBookings.length === 0 ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">Chưa có đơn đặt chỗ nào phù hợp.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Đi tới trang đặt chỗ
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBookings.map((booking) => {
            const isBusy = busyBookingId === booking.id;
            const canConfirm =
              booking.status === 'PENDING' &&
              (user?.role === 'STAFF' || user?.role === 'ADMIN' || usingDemo);

            return (
              <article
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {booking.timeSlot?.resource?.name ?? 'Tài nguyên'}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[booking.status]}`}
                    >
                      {STATUS_LABELS[booking.status]}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">
                    Khách đặt:{' '}
                    <span className="font-medium text-slate-800">
                      {booking.user?.name ?? booking.userId}
                    </span>{' '}
                    • Số lượng: <span className="font-medium">{booking.quantity}</span>
                  </p>

                  <p className="font-mono text-xs text-slate-500">
                    #{booking.id} • {new Date(booking.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {canConfirm && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(booking.id, 'confirm')}
                      className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      Xác nhận
                    </button>
                  )}

                  {(booking.status === 'PENDING' ||
                    booking.status === 'CONFIRMED') && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(booking.id, 'cancel')}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Hủy chỗ
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
