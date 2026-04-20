import { test, expect, APIRequestContext } from '@playwright/test';

/**
 * E2E API tests for Client CRUD with FK resolution to Address.
 * Tests: list → create with address FK → verify nested address → delete → verify gone.
 */
test.describe('Client API E2E', () => {
  let api: APIRequestContext;
  let testAddressId: number;

  test.beforeAll(async ({ playwright }) => {
    api = await playwright.request.newContext({
      baseURL: 'http://localhost:8080',
      extraHTTPHeaders: { 'Content-Type': 'application/json' },
    });

    // Create a test address for client FK reference
    const res = await api.post('/api/addresses', {
      data: {
        street: 'Client E2E St',
        houseNumber: '1',
        flatNumber: '1A',
        city: 'ClientTestCity',
        postalCode: '00-001',
      },
    });
    const addr = await res.json();
    testAddressId = addr.id;
  });

  test.afterAll(async () => {
    // Clean up test address
    await api.delete(`/api/addresses/${testAddressId}`);
    await api.dispose();
  });

  test('list clients returns seeded data with nested address', async () => {
    const response = await api.get('/api/clients');
    expect(response.status()).toBe(200);
    const clients = await response.json();
    expect(Array.isArray(clients)).toBeTruthy();
    expect(clients.length).toBeGreaterThanOrEqual(1);
    expect(clients[0]).toHaveProperty('id');
    expect(clients[0]).toHaveProperty('name');
    expect(clients[0]).toHaveProperty('address');
    expect(clients[0].address).toHaveProperty('id');
    expect(clients[0].address).toHaveProperty('city');
  });

  test('create client with address FK, verify, and delete', async () => {
    // CREATE client referencing address
    const createRes = await api.post('/api/clients', {
      data: {
        name: 'E2EClient',
        surname: 'TestUser',
        pesel: '11223344556',
        phoneNumber: '555-E2E1',
        email: 'e2e@test.com',
        addressId: testAddressId,
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.id).toBeTruthy();
    expect(created.name).toBe('E2EClient');
    expect(created.address.id).toBe(testAddressId);
    expect(created.address.city).toBe('ClientTestCity');

    // VERIFY in list
    const listRes = await api.get('/api/clients');
    const clients = await listRes.json();
    const found = clients.find((c: any) => c.id === created.id);
    expect(found).toBeTruthy();
    expect(found.address.city).toBe('ClientTestCity');

    // DELETE
    const deleteRes = await api.delete(`/api/clients/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    // VERIFY gone
    const afterDelete = await api.get('/api/clients');
    const afterList = await afterDelete.json();
    expect(afterList.find((c: any) => c.id === created.id)).toBeUndefined();
  });

  test('create client with invalid PESEL returns 400', async () => {
    const res = await api.post('/api/clients', {
      data: {
        name: 'Bad',
        surname: 'Pesel',
        pesel: '123',  // Must be exactly 11 chars
        phoneNumber: '555-0001',
        email: 'bad@test.com',
        addressId: testAddressId,
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    const peselError = body.errors.find((e: any) => e.field === 'pesel');
    expect(peselError).toBeTruthy();
  });

  test('create client with non-existent address returns 404', async () => {
    const res = await api.post('/api/clients', {
      data: {
        name: 'NoAddr',
        surname: 'Client',
        pesel: '12345678901',
        phoneNumber: '555-0001',
        email: 'noaddr@test.com',
        addressId: 999999,
      },
    });
    expect(res.status()).toBe(404);
  });

  test('create client with empty body returns 400', async () => {
    const res = await api.post('/api/clients', { data: {} });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.errors.length).toBeGreaterThanOrEqual(5);
  });
});
