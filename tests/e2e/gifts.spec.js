const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerUser } = require('./helpers');

test.describe('Подарки', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gifts');
  });

  test('страница /gifts открывается и отображает список подарков', async ({ page }) => {
    await expect(page.locator('img').first()).toBeVisible();
  });

  test('в каталоге не менее 5 подарков', async ({ page }) => {
    const count = await page.locator('img').count();
    expect(count >= 5).toBe(true);
  });

  test('src у каждой картинки подарка не пустой', async ({ page }) => {
    const imgs = page.locator('img');
    const count = await imgs.count();
    for (let i = 0; i < count; i += 1) {
      const src = await imgs.nth(i).getAttribute('src');
      expect(src).toBeTruthy();
    }
  });

  test('при битом src срабатывает onerror и подставляется default-gift.png', async ({ page }) => {
    await page.evaluate(() => { document.querySelector('img').src = '/images/broken.png'; });

    await expect.poll(async () => page.locator('img').first().getAttribute('src')).toBe('/images/default-gift.png');
  });

  test('для гостя кнопки «Оформить» не отображаются', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Оформить' })).toHaveCount(0);
  });

  test('для авторизованного кнопки «Оформить» видны у подарков с stock > 0', async ({ page, context }) => {
    await registerUser(page, { email: uniqueEmail() });

    await page.goto('/gifts');

    await expect(page.getByRole('button', { name: 'Оформить' }).first()).toBeVisible();
  });
});