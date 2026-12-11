'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ROLE_META, useAuth } from '@/context/AuthContext';
import { ApiError, bookingApi } from '@/lib/api';
import type { ResourceWithSlots, TimeSlot } from '@/types/booking';

interface Feedback {
  type: 'success' | 'conflict' | 'error';
  message: string;
}

function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const startTime = start.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTime = end.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${startTime} – ${endTime}`;
}

export function ResourceBookingBoard() {
  const { user, demoResources, bookDemoSlot } = useAuth();

  const [apiResources, setApiResources] = useState<ResourceWithSlots[] | null>(
    null,
  );
  const [usingDemo, setUsingDemo] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [submittingSlotId, setSubmittingSlotId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const resourceData = await bookingApi.getResources();
      setApiResources(resourceData);
      setUsingDemo(false);
    } catch {
      setApiResources(null);
      setUsingDemo(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const resources = usingDemo ? demoResources : (apiResources ?? []);

  const categories = useMemo(() => {
    const set = new Set<string>(['Tất cả']);
    resources.forEach((r) => {
      if (r.category) set.add(r.category);
    });
    return Array.from(set);
  }, [resources]);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      const matchCat =
        selectedCategory === 'Tất cả' || r.category === selectedCategory;
      const matchQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description ?? '').toLowerCase().includes(q) ||
        (r.location ?? '').toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [resources, search, selectedCategory]);

  const stats = useMemo(() => {
    let totalSlots = 0;
    let availableSeats = 0;
    let totalSeats = 0;
    resources.forEach((r) => {
      r.timeSlots.forEach((s) => {
        totalSlots += 1;
        totalSeats += s.totalCapacity;
        availableSeats += Math.max(0, s.totalCapacity - s.bookedCount);
      });
    });
    return { totalResources: resources.length, totalSlots, availableSeats, totalSeats };
  }, [resources]);

  async function handleBook(slot: TimeSlot) {
    if (!user) {
      setFeedback({
        type: 'error',
        message: 'Vui lòng đăng nhập để đặt chỗ và lưu vào lịch sử tài khoản.',
      });
      return;
    }

    setSubmittingSlotId(slot.id);
    setFeedback(null);

    if (usingDemo) {
      const result = bookDemoSlot(slot.id, 1);
      if (result.ok && result.booking) {
        setFeedback({
          type: 'success',
          message: `Đặt giữ chỗ thành công! Mã đơn: ${result.booking.id} (PENDING). Nhân viên có thể duyệt tại mục Vận hành quầy.`,
        });
      } else if (result.conflict) {
        setFeedback({
          type: 'conflict',
          message:
            result.error ??
            'Tranh chấp chỗ (409 Conflict): Khung giờ này vừa hết chỗ.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: result.error ?? 'Đặt chỗ thất bại.',
        });
      }
      setSubmittingSlotId(null);
      return;
    }

    try {
      const idempotencyKey = crypto.randomUUID();
      const booking = await bookingApi.createBooking({
        userId: user.id,
        timeSlotId: slot.id,
        quantity: 1,
        idempotencyKey,
      });

      setFeedback({
        type: 'success',
        message: `Đặt chỗ thành công! Mã đơn: ${booking.id} (Trạng thái: ${booking.status}).`,
      });
      await fetchResources();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFeedback({
          type: 'conflict',
          message:
            'Tranh chấp chỗ (409 Conflict): Khung giờ này vừa hết chỗ hoặc vừa được người khác đặt trước.',
        });
        await fetchResources();
      } else {
        setFeedback({
          type: 'error',
          message: err instanceof Error ? err.message : 'Đặt chỗ thất bại.',
        });
      }
    } finally {
      setSubmittingSlotId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & KPI strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                Luồng Người dùng
              </span>
              {usingDemo && (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  Dữ liệu Demo tương tác trực tiếp
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Đặt phòng &amp; khung giờ trực tuyến
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Chọn không gian phù hợp và giữ chỗ theo thời gian thực. Mọi yêu cầu
              đều gắn <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">Idempotency-Key</code>{' '}
              và kiểm soát phiên bản tránh đặt trùng.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[320px]">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
              <p className="text-xs font-medium text-slate-500">Tài nguyên</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {stats.totalResources}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
              <p className="text-xs font-medium text-slate-500">Khung giờ</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {stats.totalSlots}
              </p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-3">
              <p className="text-xs font-medium text-teal-800">Chỗ trống</p>
              <p className="mt-1 text-xl font-bold text-teal-900">
                {stats.availableSeats}/{stats.totalSeats}
              </p>
            </div>
          </div>
        </div>

        {/* Auth prompt if guest */}
        {!user && (
          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3.5 sm:flex-row sm:items-center">
            <p className="text-sm text-teal-950">
              Bạn đang xem với tư cách khách. Đăng nhập để đặt chỗ hoặc chuyển đổi nhanh giữa 3 luồng{' '}
              <strong>Người dùng / Nhân viên / Admin</strong>.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Đăng nhập ngay
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-teal-300 bg-white px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-50"
              >
                Đăng ký
              </Link>
            </div>
          </div>
        )}

        {user && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span>Đang đặt chỗ với tài khoản:</span>
              <strong className="text-slate-900">{user.name}</strong>
              <span
                className={`rounded border px-2 py-0.5 font-semibold ${ROLE_META[user.role].badgeClass}`}
              >
                {ROLE_META[user.role].label}
              </span>
            </div>
            <Link
              href="/bookings"
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Xem lịch sử đặt chỗ →
            </Link>
          </div>
        )}
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm phòng họp, sân, khu vực..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none sm:w-64"
          />
          <button
            type="button"
            onClick={fetchResources}
            disabled={loading}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Làm mới
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : feedback.type === 'conflict'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Resource Cards */}
      {filteredResources.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Không tìm thấy tài nguyên nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {filteredResources.map((resource) => (
            <article
              key={resource.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {resource.category && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {resource.category}
                        </span>
                      )}
                      {resource.location && (
                        <span className="text-xs text-slate-500">
                          {resource.location}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {resource.name}
                    </h2>
                  </div>

                  {resource.priceLabel && (
                    <span className="shrink-0 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                      {resource.priceLabel}
                    </span>
                  )}
                </div>

                {resource.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {resource.description}
                  </p>
                )}

                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Khung giờ hôm nay
                  </p>

                  {resource.timeSlots.map((slot) => {
                    const remaining = Math.max(
                      0,
                      slot.totalCapacity - slot.bookedCount,
                    );
                    const isFull = remaining === 0;
                    const ratio =
                      slot.totalCapacity > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (slot.bookedCount / slot.totalCapacity) * 100,
                            ),
                          )
                        : 100;
                    const isSubmitting = submittingSlotId === slot.id;

                    return (
                      <div
                        key={slot.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {formatTimeRange(slot.startTime, slot.endTime)}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  isFull
                                    ? 'bg-rose-100 text-rose-700'
                                    : remaining === 1
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {isFull
                                  ? 'Đã đầy'
                                  : remaining === 1
                                    ? 'Chỉ còn 1 chỗ'
                                    : `Còn ${remaining} chỗ`}
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-[11px] text-slate-500">
                              Đã đặt {slot.bookedCount}/{slot.totalCapacity} • v{slot.version}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={isFull || isSubmitting}
                            onClick={() => handleBook(slot)}
                            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                              isFull
                                ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                                : 'bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-60'
                            }`}
                          >
                            {isFull
                              ? 'Hết chỗ'
                              : isSubmitting
                                ? 'Đang xử lý...'
                                : 'Đặt chỗ'}
                          </button>
                        </div>

                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full transition-all ${
                              isFull
                                ? 'bg-rose-500'
                                : ratio >= 75
                                  ? 'bg-amber-500'
                                  : 'bg-teal-600'
                            }`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
