'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEMO_USERS,
  INITIAL_DEMO_BOOKINGS,
  INITIAL_DEMO_RESOURCES,
} from '@/lib/mockData';
import type {
  BookingItem,
  ResourceWithSlots,
  User,
  UserRole,
} from '@/types/booking';

const STORAGE_USER_KEY = 'booking_auth_user_v1';
const STORAGE_USERS_LIST_KEY = 'booking_registered_users_v1';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
}

interface AuthContextValue {
  user: User | null;
  allUsers: User[];
  isReady: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User };
  loginAsRole: (role: UserRole) => User;
  register: (input: RegisterInput) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  demoResources: ResourceWithSlots[];
  demoBookings: BookingItem[];
  bookDemoSlot: (timeSlotId: string, quantity?: number) => { ok: boolean; booking?: BookingItem; error?: string; conflict?: boolean };
  updateDemoBookingStatus: (bookingId: string, nextStatus: 'CONFIRMED' | 'CANCELLED') => void;
  addDemoResource: (input: { name: string; category: string; location: string; priceLabel: string; capacity: number; description: string }) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(DEMO_USERS);
  const [isReady, setIsReady] = useState(false);
  const [demoResources, setDemoResources] = useState<ResourceWithSlots[]>(
    INITIAL_DEMO_RESOURCES,
  );
  const [demoBookings, setDemoBookings] = useState<BookingItem[]>(
    INITIAL_DEMO_BOOKINGS,
  );

  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem(STORAGE_USERS_LIST_KEY);
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers) as User[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAllUsers(parsed);
        }
      }
      const savedUser = localStorage.getItem(STORAGE_USER_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser) as User);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsReady(true);
    }
  }, []);

  const persistUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || password.trim().length < 4) {
        return {
          ok: false,
          error: 'Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 4 ký tự.',
        };
      }

      const found = allUsers.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return {
          ok: false,
          error:
            'Không tìm thấy tài khoản này. Bạn có thể đăng ký mới hoặc dùng 1 trong 3 tài khoản mẫu bên dưới.',
        };
      }

      persistUser(found);
      return { ok: true, user: found };
    },
    [allUsers, persistUser],
  );

  const loginAsRole = useCallback(
    (role: UserRole) => {
      const target =
        allUsers.find((u) => u.role === role) ??
        DEMO_USERS.find((u) => u.role === role) ??
        DEMO_USERS[0];
      persistUser(target);
      return target;
    },
    [allUsers, persistUser],
  );

  const register = useCallback(
    (input: RegisterInput) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalizedEmail.includes('@')) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ họ tên và email hợp lệ.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
      }
      if (allUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'Email này đã tồn tại trong hệ thống.' };
      }

      const newUser: User = {
        id: `usr_${Date.now().toString(36)}`,
        name: input.name.trim(),
        email: normalizedEmail,
        role: input.role,
        phone: input.phone?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const nextList = [newUser, ...allUsers];
      setAllUsers(nextList);
      try {
        localStorage.setItem(STORAGE_USERS_LIST_KEY, JSON.stringify(nextList));
      } catch {
        // ignore
      }
      persistUser(newUser);
      return { ok: true, user: newUser };
    },
    [allUsers, persistUser],
  );

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const bookDemoSlot = useCallback(
    (timeSlotId: string, quantity = 1) => {
      const actor = user ?? DEMO_USERS[0];
      let targetResource: ResourceWithSlots | undefined;
      let targetSlot: ResourceWithSlots['timeSlots'][number] | undefined;

      for (const r of demoResources) {
        const s = r.timeSlots.find((slot) => slot.id === timeSlotId);
        if (s) {
          targetResource = r;
          targetSlot = s;
          break;
        }
      }

      if (!targetResource || !targetSlot) {
        return { ok: false, error: 'Không tìm thấy khung giờ.' };
      }

      if (targetSlot.bookedCount + quantity > targetSlot.totalCapacity) {
        return {
          ok: false,
          conflict: true,
          error: 'Tranh chấp chỗ (409 Conflict): Khung giờ này đã đủ số lượng.',
        };
      }

      const updatedSlot = {
        ...targetSlot,
        bookedCount: targetSlot.bookedCount + quantity,
        version: targetSlot.version + 1,
      };

      setDemoResources((prev) =>
        prev.map((r) =>
          r.id !== targetResource!.id
            ? r
            : {
                ...r,
                timeSlots: r.timeSlots.map((s) =>
                  s.id === timeSlotId ? updatedSlot : s,
                ),
              },
        ),
      );

      const newBooking: BookingItem = {
        id: `bk_${Date.now().toString(36).slice(-6)}`,
        userId: actor.id,
        timeSlotId,
        quantity,
        status: 'PENDING',
        idempotencyKey:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `idem-${Date.now()}`,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        user: actor,
        timeSlot: {
          ...updatedSlot,
          resource: {
            id: targetResource.id,
            name: targetResource.name,
            location: targetResource.location,
          },
        },
      };

      setDemoBookings((prev) => [newBooking, ...prev]);
      return { ok: true, booking: newBooking };
    },
    [demoResources, user],
  );

  const updateDemoBookingStatus = useCallback(
    (bookingId: string, nextStatus: 'CONFIRMED' | 'CANCELLED') => {
      const target = demoBookings.find((b) => b.id === bookingId);
      if (!target) return;

      const wasActive = target.status === 'PENDING' || target.status === 'CONFIRMED';

      setDemoBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: nextStatus,
                expiresAt: nextStatus === 'CONFIRMED' ? null : b.expiresAt,
              }
            : b,
        ),
      );

      if (nextStatus === 'CANCELLED' && wasActive) {
        setDemoResources((prev) =>
          prev.map((r) => ({
            ...r,
            timeSlots: r.timeSlots.map((s) =>
              s.id === target.timeSlotId
                ? {
                    ...s,
                    bookedCount: Math.max(0, s.bookedCount - target.quantity),
                    version: s.version + 1,
                  }
                : s,
            ),
          })),
        );
      }
    },
    [demoBookings],
  );

  const addDemoResource = useCallback(
    (input: {
      name: string;
      category: string;
      location: string;
      priceLabel: string;
      capacity: number;
      description: string;
    }) => {
      const resourceId = `res_${Date.now().toString(36)}`;
      const start = new Date();
      start.setHours(15, 0, 0, 0);
      const end = new Date();
      end.setHours(16, 30, 0, 0);

      const newResource: ResourceWithSlots = {
        id: resourceId,
        name: input.name,
        category: input.category,
        location: input.location,
        priceLabel: input.priceLabel,
        capacity: input.capacity,
        description: input.description,
        timeSlots: [
          {
            id: `slot_${Date.now().toString(36)}`,
            resourceId,
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            totalCapacity: Math.max(1, Math.min(input.capacity, 6)),
            bookedCount: 0,
            version: 1,
          },
        ],
      };

      setDemoResources((prev) => [newResource, ...prev]);
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      allUsers,
      isReady,
      login,
      loginAsRole,
      register,
      logout,
      demoResources,
      demoBookings,
      bookDemoSlot,
      updateDemoBookingStatus,
      addDemoResource,
    }),
    [
      user,
      allUsers,
      isReady,
      login,
      loginAsRole,
      register,
      logout,
      demoResources,
      demoBookings,
      bookDemoSlot,
      updateDemoBookingStatus,
      addDemoResource,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'STAFF':
      return '/staff';
    default:
      return '/';
  }
}

export const ROLE_META: Record<
  UserRole,
  { label: string; badgeClass: string; description: string }
> = {
  USER: {
    label: 'Người dùng',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    description: 'Đặt phòng/sân theo khung giờ, theo dõi & hủy đơn cá nhân.',
  },
  STAFF: {
    label: 'Nhân viên',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'Duyệt đơn giữ chỗ tại quầy, xác nhận check-in & giải phóng slot.',
  },
  ADMIN: {
    label: 'Quản trị viên',
    badgeClass: 'bg-slate-900 text-white border-slate-900',
    description: 'Quản lý tài nguyên, cấu hình sức chứa, giám sát công suất & nhân sự.',
  },
};
