const request = require('supertest');
const app = require('../../src/app');
const { createGift } = require('../../src/services/giftService');

describe('API /api/gifts', () => {
  describe('GET /api/gifts', () => {
    test('возвращает 200 и массив подарков', async () => {
      await createGift({ title: 'Ёлка', priceInPoints: 50 });
      await createGift({ title: 'Сани', priceInPoints: 80 });

      const res = await request(app).get('/api/gifts');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });

  describe('GET /api/gifts/:id', () => {
    test('возвращает 200 и объект подарка', async () => {
      const gift = await createGift({ title: 'Мишка', priceInPoints: 30 });

      const res = await request(app).get(`/api/gifts/${gift.id}`);

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Мишка');
    });

    test('возвращает 404 для несуществующего id', async () => {
      const res = await request(app).get('/api/gifts/9999');

      expect(res.status).toBe(404);
    });
  });
});