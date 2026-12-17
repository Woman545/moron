const request = require('supertest');
const app = require('../../src/app');

describe('API /api/auth', () => {
  describe('POST /api/auth/register', () => {
    test('возвращает 201 и объект с id, email, name, token', async () => {
      const body = { name: 'Снегурочка', email: 'snegorochka@mail.ru', password: '123456' };

      const res = await request(app).post('/api/auth/register').send(body);

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.email).toBe('snegorochka@mail.ru');
      expect(res.body.name).toBe('Снегурочка');
      expect(res.body.token).toBeDefined();
    });

    test('возвращает 400 при дублирующемся email', async () => {
      const body = { name: 'A', email: 'dup@mail.ru', password: '123456' };
      await request(app).post('/api/auth/register').send(body);

      const res = await request(app).post('/api/auth/register').send({ ...body, name: 'B' });

      expect(res.status).toBe(400);
    });

    test('возвращает 400 при коротком пароле', async () => {
      const res = await request(app).post('/api/auth/register').send({ name: 'C', email: 'short@mail.ru', password: '123' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    test('возвращает 200 и JWT при корректных данных', async () => {
      const body = { name: 'D', email: 'login@mail.ru', password: '123456' };
      await request(app).post('/api/auth/register').send(body);

      const res = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });

      expect(res.status).toBe(200);
      expect(res.body.token.split('.')).toHaveLength(3);
    });

    test('возвращает 401 при неверном пароле', async () => {
      await request(app).post('/api/auth/register').send({ name: 'E', email: 'badpass@mail.ru', password: '123456' });


      const res = await request(app).post('/api/auth/login').send({ email: 'badpass@mail.ru', password: 'wrong' });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    test('очищает cookie token и возвращает 200', async () => {
      const reg = await request(app).post('/api/auth/register').send({ name: 'F', email: 'logout@mail.ru', password: '123456' });
      const token = reg.body.token;

      const res = await request(app).post('/api/auth/logout').set('Cookie', `token=${token}`);

      expect(res.status).toBe(200);
      expect(String(res.headers['set-cookie'])).toContain('token=;');
    });
  });
});