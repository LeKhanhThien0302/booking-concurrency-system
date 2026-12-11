'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getRoleHomePath, ROLE_META, useAuth } from '@/context/AuthContext';
import { bookingApi } from '@/lib/api';
import type { UserRole } from '@/types/booking';

type ConnectionState = 'checking' | 'connected' | 'demo';

interface NavLinkItem {
  href: string;
  label: string;
}

function getNavLinks(role?: UserRole): NavLinkItem[] {
  if (role === 'ADMIN') {
    return [
      { href: '/admin', label: 'Quản trị hệ thống' },
      { href: '/staff', label: 'Vận hành quầy' },
      { href: '/', label: 'Đặt chỗ' },
      { href: '/bookings', label: 'Đơn đặt chỗ' },
    ];
  }
  if (role === 'STAFF') {
    return [
      { href: '/staff', label: 'Vận hành quầy' },
      { href: '/', label: 'Lịch khung giờ' },
      { href: '/bookings', label: 'Tất cả đơn' },
    ];
  }
  return [
    { href: '/', label: 'Đặt chỗ' },
    { href: '/bookings', label: 'Lịch sử của tôi' },
  ];
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loginAsRole } = useAuth();
  const [status, setStatus] = useState<ConnectionState>('checking');

  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        const res = await bookingApi.getHealth();
        if (active) {
          setStatus(res.status === 'ok' ? 'connected' : 'demo');
        }
      } catch {
        if (active) {
          setStatus('demo');
        }
      }
    }

    checkHealth();
    const timer = setInterval(checkHealth, 20000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const navLinks = getNavLinks(user?.role);

  function handleQuickSwitch(role: UserRole) {
    const switched = loginAsRole(role);
    router.push(getRoleHomePath(switched.role));
  }

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={user ? getRoleHomePath(user.role) : '/'}
            className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
              BC
            </span>
            <span className="hidden sm:inline">BookingFlow</span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Điều hướng chính">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div
            title="Trạng thái kết nối Backend API"
            className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 md:flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'connected'
                  ? 'bg-emerald-500'
                  : status === 'checking'
                    ? 'animate-pulse bg-amber-400'
                    : 'bg-teal-500'
              }`}
            />
            <span>
              {status === 'connected'
                ? 'API Online'
                : status === 'checking'
                  ? 'Đang kiểm tra...'
                  : 'Chế độ Demo'}
            </span>
          </div>

          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 lg:flex">
                {(['USER', 'STAFF', 'ADMIN'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleQuickSwitch(r)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      user.role === r
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {r === 'USER' ? 'User' : r === 'STAFF' ? 'Staff' : 'Admin'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[110px] truncate text-xs font-semibold leading-none text-slate-900">
                    {user.name}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${ROLE_META[user.role].badgeClass}`}
                  >
                    {ROLE_META[user.role].label}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
