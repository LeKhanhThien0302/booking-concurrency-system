'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getRoleHomePath, ROLE_META, useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types/booking';

const QUICK_ACCOUNTS: { role: UserRole; email: string }[] = [
  { role: 'USER', email: 'user@booking.vn' },
  { role: 'STAFF', email: 'staff@booking.vn' },
  { role: 'ADMIN', email: 'admin@booking.vn' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, loginAsRole } = useAuth();

  const [email, setEmail] = useState('user@booking.vn');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok || !result.user) {
      setError(result.error ?? 'Đăng nhập thất bại.');
      return;
    }
    router.push(getRoleHomePath(result.user.role));
  }

  function handleQuickLogin(role: UserRole) {
    const signedIn = loginAsRole(role);
    router.push(getRoleHomePath(signedIn.role));
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 py-4 lg:grid-cols-12 lg:items-stretch">
      <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-900 p-8 text-slate-100 lg:col-span-5">
        <div>
          <span className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
            Booking Concurrency Platform
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Quản lý đặt chỗ chính xác đến từng khung giờ.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Phân tách rõ 3 không gian làm việc cho Người dùng, Nhân viên vận
            hành và Quản trị viên — chống đặt trùng bằng Transaction Lock và
            Idempotency Key.
          </p>
        </div>

        <div className="mt-8 space-y-3 border-t border-slate-800 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            3 luồng phân quyền trong hệ thống
          </p>
          {(['USER', 'STAFF', 'ADMIN'] as UserRole[]).map((role) => (
            <div key={role} className="rounded-xl border border-slate-800 bg-slate-800/50 p-3">
              <p className="text-sm font-semibold text-white">{ROLE_META[role].label}</p>
              <p className="mt-0.5 text-xs text-slate-400">{ROLE_META[role].description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Đăng nhập</h2>
          <p className="mt-1 text-sm text-slate-600">
            Hệ thống sẽ tự điều hướng đến đúng giao diện theo vai trò tài khoản của bạn.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@booking.vn"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700"
            >
              Mật khẩu
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            Đăng nhập vào hệ thống
          </button>
        </form>

        <div className="mt-7 border-t border-slate-200 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Đăng nhập nhanh để trải nghiệm 3 luồng
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {QUICK_ACCOUNTS.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleQuickLogin(item.role)}
                className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-teal-500 hover:bg-teal-50/50"
              >
                <span className="text-sm font-semibold text-slate-900">
                  {ROLE_META[item.role].label}
                </span>
                <span className="mt-0.5 truncate text-xs text-slate-500">
                  {item.email}
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Chưa có tài khoản?{' '}
          <Link
            href="/register"
            className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
          >
            Đăng ký ngay
          </Link>
        </p>
      </section>
    </div>
  );
}
