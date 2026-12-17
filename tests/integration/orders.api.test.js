const request = require('supertest');
const app = require('../../src/app');
const { createGift } = require('../../src/services/giftService');

let counter = 0;

async function registerUser() {
  counter += 1;
  const res = await request(app).post('/api/auth/register').send({ name: 'U', email: `o${counter}@mail.ru`, password: '123456' });
  return res.body;
}

describe('API /api/orders', () => {
  describe('POST /api/orders', () => {
    test('возвращает 201 при валидном запросе и достаточном балансе', async () => {
      const user = await registerUser();
      const gift = await createGift({ title: 'Коньки', priceInPoints: 50 });

      const res = await request(app).post('/api/orders').set('Cookie', `token=${user.token}`).send({ giftId: gift.id });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('pending');
    });

    test('возвращает 401 без авторизации', async () => {
      const gift = await createGift({ title: 'Шар', priceInPoints: 10 });

      const res = await request(app).post('/api/orders').send({ giftId: gift.id });

      expect(res.status).toBe(401);
    });

    test('возвращает 400 при недостатке баллов', async () => {
      const user = await registerUser();
      const gift = await createGift({ title: 'Дракон', priceInPoints: 1000 });

      const res = await request(app).post('/api/orders').set('Cookie', `token=${user.token}`).send({ giftId: gift.id });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/orders/my', () => {
    test('возвращает 200 и заказы текущего пользователя', async () => {
      const user = await registerUser();
      const gift = await createGift({ title: 'Книга', priceInPoints: 20 });
      await request(app).post('/api/orders').set('Cookie', `token=${user.token}`).send({ giftId: gift.id });

      const res = await request(app).get('/api/orders/my').set('Cookie', `token=${user.token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].giftId).toBe(gift.id);
    });

    test('возвращает 401 без авторизации', async () => {
      const res = await request(app).get('/api/orders/my');

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/orders/:id', () => {
    test('возвращает 200 и отменяет заказ', async () => {
      const user = await registerUser();
      const gift = await createGift({ title: 'Пазл', priceInPoints: 15 });
      const order = await request(app).post('/api/orders').set('Cookie', `token=${user.token}`).send({ giftId: gift.id });

      const res = await request(app).delete(`/api/orders/${order.body.id}`).set('Cookie', `token=${user.token}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('cancelled');
    });

    test('возвращает 400 при попытке отменить чужой заказ', async () => {
      const owner = await registerUser();
      const gift = await createGift({ title: 'Машинка', priceInPoints: 15 });
      const order = await request(app).post('/api/orders').set('Cookie', `token=${owner.token}`).send({ giftId: gift.id });
      const stranger = await registerUser();

      const res = await request(app).delete(`/api/orders/${order.body.id}`).set('Cookie', `token=${stranger.token}`);

      expect(res.status).toBe(400);
    });
  });
});