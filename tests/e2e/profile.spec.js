const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerUser, getPoints, getAvailableGift } = require('./helpers');

test.describe('Профиль', () => {
  test('отображает имя, email и баланс в #points', async ({ page }) => {
    const email = uniqueEmail();
    await registerUser(page, { name: 'Внучек', email });
    await expect(page.locator('#name')).toContainText('Внучек');
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.locator('#points')).toContainText('100');
  });

  test('после оформления заказа баланс меньше, после отмены — исходный', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    const start = await getPoints(page);

    await page.goto('/gifts');
    const gift = await getAvailableGift(page);
    test.skip(!gift, 'нет доступного подарка');

    await page.locator(`.order-btn[data-id="${gift.id}"]`).click();
    await page.waitForTimeout(1500);

    await page.goto('/profile');
    await page.waitForTimeout(500);
    const afterOrder = await getPoints(page);
    expect(afterOrder).toBe(start - gift.priceInPoints);

    await page.goto('/orders');
    await page.waitForTimeout(500);
    await page.locator('.cancel-btn').click();
    await page.waitForTimeout(1500);

    await page.goto('/profile');
    await page.waitForTimeout(500);
    await expect(page.locator('#points')).toContainText(String(start));
  });
});