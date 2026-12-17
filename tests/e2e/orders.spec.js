const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerUser, getPoints, getGifts, getAvailableGift } = require('./helpers');

test.describe('Заказы', () => {
  test('оформление при достаточном балансе показывает «Заказ оформлен!»', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await page.goto('/gifts');
    const gift = await getAvailableGift(page);
    test.skip(!gift, 'нет доступного подарка');
    await page.locator(`.order-btn[data-id="${gift.id}"]`).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('#msg')).toContainText('Заказ оформлен');
  });

  test('баланс в шапке каталога уменьшается на цену подарка', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await page.goto('/gifts');
    const before = await getPoints(page);
    const gift = await getAvailableGift(page);
    test.skip(!gift, 'нет доступного подарка');
    const price = gift.priceInPoints;

    await page.locator(`.order-btn[data-id="${gift.id}"]`).click();
    await page.waitForTimeout(1500);

    const after = await getPoints(page);
    expect(after).toBe(before - price);
  });

  test('оформление при недостатке баллов показывает ошибку', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    const gifts = await getGifts(page);
    const expensive = gifts.filter(g => g.priceInPoints > 100 && g.stock > 0);
    test.skip(expensive.length === 0, 'нет подарка дороже 100 баллов');

    await page.goto('/gifts');
    const expensiveGift = expensive[0];
    await page.locator(`.order-btn[data-id="${expensiveGift.id}"]`).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('#msg')).toContainText(/недостаточно|not enough|ошибка|error/i);
  });

  test('оформленный заказ появляется на /orders с названием, ценой и статусом pending', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await page.goto('/gifts');
    const gift = await getAvailableGift(page);
    test.skip(!gift, 'нет доступного подарка');

    await page.locator(`.order-btn[data-id="${gift.id}"]`).click();
    await page.waitForTimeout(1500);
    await page.goto('/orders');
    await page.waitForTimeout(1000);

    await expect(page.locator('#orderList')).toContainText(gift.title);
    await expect(page.locator('#orderList')).toContainText(String(gift.priceInPoints));
    await expect(page.locator('.status')).toContainText('pending');
  });

  test('после отмены статус меняется на cancelled, кнопка исчезает, баллы возвращаются', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await page.goto('/gifts');
    const gift = await getAvailableGift(page);
    test.skip(!gift, 'нет доступного подарка');

    await page.locator(`.order-btn[data-id="${gift.id}"]`).click();
    await page.waitForTimeout(1500);
    await page.goto('/orders');
    await page.waitForTimeout(1000);

    await page.locator('.cancel-btn').click();
    await page.waitForTimeout(1500);

    await expect(page.locator('.status')).toContainText('cancelled');
    await expect(page.locator('.cancel-btn')).toHaveCount(0);

    await page.goto('/profile');
    await page.waitForTimeout(500);
    await expect(page.locator('#points')).toContainText('100');
  });
});