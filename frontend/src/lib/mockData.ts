import type { BookingItem, ResourceWithSlots, User } from '@/types/booking';

export const DEMO_USERS: User[] = [
  {
    id: 'usr_customer_01',
    name: 'Nguyễn Minh Anh',
    email: 'user@booking.vn',
    role: 'USER',
    phone: '0901 234 567',
  },
  {
    id: 'usr_staff_01',
    name: 'Trần Hoàng Nam',
    email: 'staff@booking.vn',
    role: 'STAFF',
    phone: '0908 765 432',
  },
  {
    id: 'usr_admin_01',
    name: 'Lê Khánh Thiện',
    email: 'admin@booking.vn',
    role: 'ADMIN',
    phone: '0912 888 999',
  },
];

function todayAt(hour: number, minute = 0): string {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const INITIAL_DEMO_RESOURCES: ResourceWithSlots[] = [
  {
    id: 'res_room_a',
    name: 'Phòng họp Executive A1',
    category: 'Phòng họp',
    location: 'Tầng 4 • Khu A',
    priceLabel: '350.000đ / giờ',
    description:
      'Phòng họp tiêu chuẩn doanh nghiệp với màn hình 4K 75 inch, bảng kính và hệ thống hội nghị truyền hình.',
    capacity: 12,
    timeSlots: [
      {
        id: 'slot_a1_0900',
        resourceId: 'res_room_a',
        startTime: todayAt(9, 0),
        endTime: todayAt(10, 30),
        totalCapacity: 4,
        bookedCount: 3,
        version: 5,
      },
      {
        id: 'slot_a1_1100',
        resourceId: 'res_room_a',
        startTime: todayAt(11, 0),
        endTime: todayAt(12, 30),
        totalCapacity: 4,
        bookedCount: 4,
        version: 8,
      },
      {
        id: 'slot_a1_1400',
        resourceId: 'res_room_a',
        startTime: todayAt(14, 0),
        endTime: todayAt(15, 30),
        totalCapacity: 4,
        bookedCount: 1,
        version: 2,
      },
    ],
  },
  {
    id: 'res_court_01',
    name: 'Sân Pickleball VIP 01',
    category: 'Thể thao',
    location: 'Khu ngoài trời • Có mái che',
    priceLabel: '220.000đ / giờ',
    description:
      'Mặt sân tiêu chuẩn thi đấu, hệ thống đèn LED chống chói ban đêm, kèm khu vực nghỉ mát riêng.',
    capacity: 4,
    timeSlots: [
      {
        id: 'slot_c1_1700',
        resourceId: 'res_court_01',
        startTime: todayAt(17, 0),
        endTime: todayAt(18, 0),
        totalCapacity: 2,
        bookedCount: 1,
        version: 3,
      },
      {
        id: 'slot_c1_1830',
        resourceId: 'res_court_01',
        startTime: todayAt(18, 30),
        endTime: todayAt(19, 30),
        totalCapacity: 2,
        bookedCount: 0,
        version: 1,
      },
    ],
  },
  {
    id: 'res_studio_b',
    name: 'Co-working Studio B2',
    category: 'Không gian làm việc',
    location: 'Tầng 2 • Khu Sáng tạo',
    priceLabel: '120.000đ / slot',
    description:
      'Không gian làm việc yên tĩnh, tốc độ mạng 1Gbps, phục vụ trà/cà phê miễn phí suốt khung giờ.',
    capacity: 8,
    timeSlots: [
      {
        id: 'slot_b2_0900',
        resourceId: 'res_studio_b',
        startTime: todayAt(9, 0),
        endTime: todayAt(12, 0),
        totalCapacity: 8,
        bookedCount: 5,
        version: 6,
      },
      {
        id: 'slot_b2_1330',
        resourceId: 'res_studio_b',
        startTime: todayAt(13, 30),
        endTime: todayAt(17, 0),
        totalCapacity: 8,
        bookedCount: 2,
        version: 2,
      },
    ],
  },
];

export const INITIAL_DEMO_BOOKINGS: BookingItem[] = [
  {
    id: 'bk_2026_001',
    userId: 'usr_customer_01',
    timeSlotId: 'slot_a1_0900',
    quantity: 1,
    status: 'PENDING',
    idempotencyKey: 'idem-demo-001',
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    user: DEMO_USERS[0],
    timeSlot: {
      ...INITIAL_DEMO_RESOURCES[0].timeSlots[0],
      resource: {
        id: 'res_room_a',
        name: 'Phòng họp Executive A1',
        location: 'Tầng 4 • Khu A',
      },
    },
  },
  {
    id: 'bk_2026_002',
    userId: 'usr_customer_01',
    timeSlotId: 'slot_c1_1700',
    quantity: 1,
    status: 'CONFIRMED',
    idempotencyKey: 'idem-demo-002',
    expiresAt: null,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    user: DEMO_USERS[0],
    timeSlot: {
      ...INITIAL_DEMO_RESOURCES[1].timeSlots[0],
      resource: {
        id: 'res_court_01',
        name: 'Sân Pickleball VIP 01',
        location: 'Khu ngoài trời • Có mái che',
      },
    },
  },
  {
    id: 'bk_2026_003',
    userId: 'usr_staff_01',
    timeSlotId: 'slot_b2_0900',
    quantity: 1,
    status: 'CANCELLED',
    idempotencyKey: 'idem-demo-003',
    expiresAt: null,
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    user: DEMO_USERS[1],
    timeSlot: {
      ...INITIAL_DEMO_RESOURCES[2].timeSlots[0],
      resource: {
        id: 'res_studio_b',
        name: 'Co-working Studio B2',
        location: 'Tầng 2 • Khu Sáng tạo',
      },
    },
  },
];
