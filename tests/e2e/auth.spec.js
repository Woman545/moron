const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerUser, loginUser } = require('./helpers');

test.describe('Авторизация', () => {
  test('главная страница открывается и содержит заголовок «Дед Мороз»', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Подарки от Деда Мороза');
  });

  test('для гостя видны ссылки «Войти» и «Регистрация»', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
  });

  test('для авторизованного видны «Профиль», «Мои заказы», «Выйти»', async ({ page }) => {
    const email = uniqueEmail();
    await registerUser(page, { email });
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Профиль' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Мои заказы' })).toBeVisible();
    await expect(page.locator('#logout')).toBeVisible();
  });

  test('страница /register отображает форму с полями name, email, password', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test('регистрация перенаправляет на /profile с балансом 100 баллов', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await expect(page).toHaveURL(/\/profile/);
    await expect(page.locator('#points')).toContainText('100');
  });

  test('регистрация с занятым email показывает ошибку', async ({ page }) => {
    const email = uniqueEmail();
    await registerUser(page, { email });
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Друг');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page.locator('#error')).toBeVisible();
  });

  test('логин с корректными данными перенаправляет на /profile', async ({ page }) => {
    const email = uniqueEmail();
    await registerUser(page, { email });
    await page.goto('/');
    await page.evaluate(() => document.getElementById('logout').click());
    await page.waitForURL(/\/$/);
    await loginUser(page, email);
    await expect(page).toHaveURL(/\/profile/);
  });

  test('логин с неверным паролем показывает ошибку в #error', async ({ page }) => {
    const email = uniqueEmail();
    await registerUser(page, { email });
    await page.goto('/login');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    await expect(page.locator('#error')).toBeVisible();
  });

  test('кнопка «Выйти» возвращает на главную', async ({ page }) => {
    await registerUser(page, { email: uniqueEmail() });
    await page.goto('/');
    await page.evaluate(() => document.getElementById('logout').click());
    await page.waitForURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
  });

  test('/profile без авторизации перенаправляет на /login', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login/);
  });
});