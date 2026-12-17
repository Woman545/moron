const { register, login, verifyToken } = require('../../src/services/authService');

describe('authService', () => {
  describe('register', () => {
    test('успешно создаёт пользователя и возвращает объект { user, token }', async () => {
      const data = { name: 'Снегурочка', email: 'snegorochka@mail.ru', password: '123456' };

      const result = await register(data);

      expect(result.user.email).toBe('snegorochka@mail.ru');
      expect(result.user.name).toBe('Снегурочка');
      expect(typeof result.token).toBe('string');
    });

    test('выбрасывает ошибку "Email already used" при дублирующемся email', async () => {
      const data = { name: 'Снегурочка', email: 'dup@mail.ru', password: '123456' };
      await register(data);

      await expect(register(data)).rejects.toThrow('Email already used');
    });

    test('выбрасывает ошибку "Password too short" при пароле короче 6 символов', async () => {
      const data = { name: 'Мороз', email: 'short@mail.ru', password: '12345' };

      await expect(register(data)).rejects.toThrow('Password too short');
    });

    test('новому пользователю начисляется стартовый баланс 100 баллов', async () => {
      const data = { name: 'Олень', email: 'deer@mail.ru', password: '123456' };

      const { user } = await register(data);

      expect(user.points).toBe(100);
    });
  });

  describe('login', () => {
    test('возвращает JWT-токен при корректных email и пароле', async () => {
      const data = { name: 'Снеговик', email: 'snowman@mail.ru', password: '123456' };
      await register(data);

      const result = await login({ email: data.email, password: data.password });

      expect(typeof result.token).toBe('string');
      expect(result.token.split('.')).toHaveLength(3);
    });

    test('выбрасывает ошибку "User not found" при несуществующем email', async () => {
      const creds = { email: 'ghost@mail.ru', password: '123456' };

      await expect(login(creds)).rejects.toThrow('User not found');
    });

    test('выбрасывает ошибку "Invalid password" при неверном пароле', async () => {
      const data = { name: 'Гном', email: 'gnome@mail.ru', password: '123456' };
      await register(data);

      await expect(login({ email: data.email, password: 'wrong' })).rejects.toThrow('Invalid password');
    });
  });

  describe('verifyToken', () => {
    test('возвращает payload с id для валидного токена', async () => {
      const { user, token } = await register({ name: 'Эльф', email: 'elf@mail.ru', password: '123456' });

      const payload = verifyToken(token);

      expect(payload.id).toBe(user.id);
    });
  });
});