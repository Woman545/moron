let counter = 0;

function uniqueEmail() {
  counter += 1;
  return `e2e-${Date.now()}-${counter}-${Math.random().toString(36).slice(2)}@test.ru`;
}

async function registerUser(page, { name = 'Тестовый', email, password = '123456' } = {}) {
  await page.goto('/register');
  await page.fill('input[name="name"]', name);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
}

async function loginUser(page, email, password = '123456') {
  await page.goto('/login');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
}

async function getPoints(page) {
  const text = await page.locator('#points').innerText();
  return parseInt(text.replace(/\D/g, ''), 10);
}

async function getGifts(page) {
  const res = await page.request.get('/api/gifts');
  return res.json();
}

async function getAvailableGift(page) {
  const gifts = await getGifts(page);
  return gifts.find(g => g.stock > 0 && g.priceInPoints <= 100);
}

module.exports = { uniqueEmail, registerUser, loginUser, getPoints, getGifts, getAvailableGift };