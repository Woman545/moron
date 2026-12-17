const request = require('supertest');
const app = require('../../src/app');

describe('API /api/me', () => {
  test('возвращает 200 и данные пользователя (id, email, name, points)', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'Проф', email: 'me@mail.ru', password: '123456' });

    const res = await request(app).get('/api/me').set('Cookie', `token=${reg.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(reg.body.id);
    expect(res.body.email).toBe('me@mail.ru');
    expect(res.body.name).toBe('Проф');
    expect(res.body.points).toBe(100);
  });

  test('не возвращает поле passwordHash', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'Хэш', email: 'hash@mail.ru', password: '123456' });

    const res = await request(app).get('/api/me').set('Cookie', `token=${reg.body.token}`);

    expect(res.body.passwordHash).toBeUndefined();
  });

  test('возвращает 401 без авторизации', async () => {
    const res = await request(app).get('/api/me');

    expect(res.status).toBe(401);
  });
});