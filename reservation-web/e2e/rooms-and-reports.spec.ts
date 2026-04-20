import { test, expect, APIRequestContext } from '@playwright/test';

/**
 * E2E API tests for Room-related entities and Reports.
 * Tests: RoomStatus CRUD, RoomType CRUD, Room CRUD with FK,
 *        Rate CRUD with composite FK, and report endpoints.
 */
test.describe('Room Entities & Reports API E2E', () => {
  let api: APIRequestContext;

  test.beforeAll(async ({ playwright }) => {
    api = await playwright.request.newContext({
      baseURL: 'http://localhost:8080',
      extraHTTPHeaders: { 'Content-Type': 'application/json' },
    });
  });

  test.afterAll(async () => {
    await api.dispose();
  });

  // ---- Room Status ----

  test('room status CRUD lifecycle', async () => {
    // LIST
    const listRes = await api.get('/api/room-statuses');
    expect(listRes.status()).toBe(200);
    const statuses = await listRes.json();
    expect(statuses.length).toBeGreaterThanOrEqual(1);

    // CREATE
    const createRes = await api.post('/api/room-statuses', {
      data: { status: 'E2EStatus', statusDescription: 'E2E test room status' },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.status).toBe('E2EStatus');

    // VERIFY
    const verifyRes = await api.get('/api/room-statuses');
    const updated = await verifyRes.json();
    expect(updated.find((s: any) => s.id === created.id)).toBeTruthy();

    // DELETE
    const delRes = await api.delete(`/api/room-statuses/${created.id}`);
    expect(delRes.status()).toBe(200);
  });

  // ---- Room Type ----

  test('room type CRUD lifecycle', async () => {
    const createRes = await api.post('/api/room-types', {
      data: { description: 'E2ERoomType', multiplier: 5 },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.description).toBe('E2ERoomType');
    expect(created.multiplier).toBe(5);

    // Verify in list
    const listRes = await api.get('/api/room-types');
    const types = await listRes.json();
    expect(types.find((t: any) => t.id === created.id)).toBeTruthy();

    // Delete
    const delRes = await api.delete(`/api/room-types/${created.id}`);
    expect(delRes.status()).toBe(200);
  });

  test('room type with invalid multiplier returns 400', async () => {
    const res = await api.post('/api/room-types', {
      data: { description: 'Bad', multiplier: 0 },
    });
    expect(res.status()).toBe(400);
  });

  // ---- Room ----

  test('room CRUD with room status FK', async () => {
    // Get a room status for FK reference
    const statusRes = await api.get('/api/room-statuses');
    const statuses = await statusRes.json();
    const roomStatusId = statuses[0].id;

    // CREATE room
    const createRes = await api.post('/api/rooms', {
      data: {
        roomStatusId,
        numberOfPeople: 3,
        description: 'E2E Test Room',
      },
    });
    expect(createRes.status()).toBe(201);
    const room = await createRes.json();
    expect(room.description).toBe('E2E Test Room');
    expect(room.roomStatus.id).toBe(roomStatusId);
    expect(room.numberOfPeople).toBe(3);

    // Verify in list
    const listRes = await api.get('/api/rooms');
    const rooms = await listRes.json();
    expect(rooms.find((r: any) => r.id === room.id)).toBeTruthy();

    // Delete
    const delRes = await api.delete(`/api/rooms/${room.id}`);
    expect(delRes.status()).toBe(200);
  });

  // ---- Rate ----

  test('rate CRUD with room and room type FK', async () => {
    const roomsRes = await api.get('/api/rooms');
    const rooms = await roomsRes.json();
    const roomId = rooms[0].id;

    const typesRes = await api.get('/api/room-types');
    const types = await typesRes.json();
    const roomTypeId = types[0].id;

    // CREATE rate
    const createRes = await api.post('/api/rates', {
      data: { roomId, roomTypeId, defaultRate: 200 },
    });
    expect(createRes.status()).toBe(201);
    const rate = await createRes.json();
    expect(rate.defaultRate).toBe(200);
    expect(rate.room.id).toBe(roomId);
    expect(rate.roomType.id).toBe(roomTypeId);

    // Verify in list
    const listRes = await api.get('/api/rates');
    const rates = await listRes.json();
    expect(rates.find((r: any) => r.id === rate.id)).toBeTruthy();

    // Delete
    const delRes = await api.delete(`/api/rates/${rate.id}`);
    expect(delRes.status()).toBe(200);
  });

  // ---- Reservation Status ----

  test('reservation status CRUD lifecycle', async () => {
    const createRes = await api.post('/api/reservation-statuses', {
      data: { status: 'E2EResStatus' },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.status).toBe('E2EResStatus');

    const listRes = await api.get('/api/reservation-statuses');
    const all = await listRes.json();
    expect(all.find((s: any) => s.id === created.id)).toBeTruthy();

    const delRes = await api.delete(`/api/reservation-statuses/${created.id}`);
    expect(delRes.status()).toBe(200);
  });

  // ---- Payment Method ----

  test('payment method CRUD lifecycle', async () => {
    const createRes = await api.post('/api/payment-methods', {
      data: { name: 'E2EPayMethod' },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.name).toBe('E2EPayMethod');

    const listRes = await api.get('/api/payment-methods');
    const all = await listRes.json();
    expect(all.find((m: any) => m.id === created.id)).toBeTruthy();

    const delRes = await api.delete(`/api/payment-methods/${created.id}`);
    expect(delRes.status()).toBe(200);
  });

  // ---- Reports ----

  test('client reservations report returns data', async () => {
    const res = await api.get('/api/reports/client-reservations');
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBeTruthy();
  });

  // NOTE: payment-methods and room-statuses reports are BLOCKED
  // because they query through the payment table, which fails due to
  // H2 reserved keyword "value" bug in PaymentEntity. Escalated to backend.
});
