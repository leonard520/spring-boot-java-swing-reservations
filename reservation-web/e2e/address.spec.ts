import { test, expect, APIRequestContext } from '@playwright/test';

/**
 * E2E API tests for Address CRUD operations.
 * Tests the full HTTP stack: Address list → create → verify → delete → verify gone.
 */
test.describe('Address API E2E', () => {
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

  test('list addresses returns seeded data', async () => {
    const response = await api.get('/api/addresses');
    expect(response.status()).toBe(200);
    const addresses = await response.json();
    expect(Array.isArray(addresses)).toBeTruthy();
    expect(addresses.length).toBeGreaterThanOrEqual(1);
    expect(addresses[0]).toHaveProperty('id');
    expect(addresses[0]).toHaveProperty('street');
    expect(addresses[0]).toHaveProperty('city');
  });

  test('create, verify, and delete address', async () => {
    // CREATE
    const createRes = await api.post('/api/addresses', {
      data: {
        street: 'E2E Test Street',
        houseNumber: '99',
        flatNumber: '1A',
        city: 'E2ECity',
        postalCode: '12-345',
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.id).toBeTruthy();
    expect(created.street).toBe('E2E Test Street');
    expect(created.city).toBe('E2ECity');

    // VERIFY in list
    const listRes = await api.get('/api/addresses');
    const addresses = await listRes.json();
    const found = addresses.find((a: any) => a.id === created.id);
    expect(found).toBeTruthy();
    expect(found.street).toBe('E2E Test Street');

    // DELETE
    const deleteRes = await api.delete(`/api/addresses/${created.id}`);
    expect(deleteRes.status()).toBe(200);

    // VERIFY gone
    const afterDelete = await api.get('/api/addresses');
    const afterList = await afterDelete.json();
    const gone = afterList.find((a: any) => a.id === created.id);
    expect(gone).toBeUndefined();
  });

  test('create address with missing fields returns 400', async () => {
    const res = await api.post('/api/addresses', {
      data: {
        street: '',
        houseNumber: '',
        flatNumber: '',
        city: '',
        postalCode: '',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.status).toBe(400);
    expect(body.error).toBe('Validation Failed');
    expect(body.errors.length).toBeGreaterThanOrEqual(5);
  });

  test('delete non-existent address returns 404', async () => {
    const res = await api.delete('/api/addresses/999999');
    expect(res.status()).toBe(404);
    const body = await res.json();
    expect(body.status).toBe(404);
  });
});
