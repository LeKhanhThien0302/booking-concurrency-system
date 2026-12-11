export type UserRole = 'USER' | 'STAFF' | 'ADMIN';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt?: string;
}

export interface TimeSlot {
  id: string;
  resourceId: string;
  startTime: string;
  endTime: string;
  totalCapacity: number;
  bookedCount: number;
  version: number;
}

export interface ResourceWithSlots {
  id: string;
  name: string;
  category?: string;
  location?: string;
  priceLabel?: string;
  description: string | null;
  capacity: number;
  timeSlots: TimeSlot[];
}

export interface BookingItem {
  id: string;
  userId: string;
  timeSlotId: string;
  quantity: number;
  status: BookingStatus;
  idempotencyKey: string;
  expiresAt: string | null;
  createdAt: string;
  user?: User;
  timeSlot?: TimeSlot & {
    resource?: {
      id: string;
      name: string;
      location?: string;
    };
  };
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  timestamp: string;
}

export interface CreateBookingPayload {
  userId: string;
  timeSlotId: string;
  quantity: number;
  idempotencyKey: string;
}
