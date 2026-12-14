import { test, expect } from '@playwright/test';
import { API_URL } from '../../fixtures/api.fixtures';

test.use({ baseURL: API_URL });

test('search products by keyword returns matching products', async ({ request }) => {
  const response = await request.get('/products/search', {
    params: { q: 'hammer' },
  });

  await expect(response).toBeOK();

  const responseBody = await response.json();

  expect(responseBody.data.length).toBeGreaterThan(0);

  for (const product of responseBody.data) {
    expect(product.name.toLowerCase()).toContain('hammer');
  }
});
