import type {
  BookingItem,
  CreateBookingPayload,
  HealthResponse,
  ResourceWithSlots,
  User,
} from '@/types/booking';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    cache: 'no-store',
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body.error ?? body.message ?? `Request failed with status ${response.status}`,
      body.details,
    );
  }

  return body as T;
}

export const bookingApi = {
  getHealth: () => apiFetch<HealthResponse>('/health'),

  getUsers: () => apiFetch<User[]>('/users'),

  getResources: () => apiFetch<ResourceWithSlots[]>('/resources'),

  getBookings: (userId?: string) => {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    return apiFetch<BookingItem[]>(`/bookings${query}`);
  },

  createBooking: (payload: CreateBookingPayload) =>
    apiFetch<BookingItem>('/bookings', {
      method: 'POST',
      headers: {
        'Idempotency-Key': payload.idempotencyKey,
      },
      body: JSON.stringify({
        userId: payload.userId,
        timeSlotId: payload.timeSlotId,
        quantity: payload.quantity,
      }),
    }),

  confirmBooking: (bookingId: string) =>
    apiFetch<BookingItem>(`/bookings/${bookingId}/confirm`, {
      method: 'POST',
    }),

  cancelBooking: (bookingId: string) =>
    apiFetch<BookingItem>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    }),
};
