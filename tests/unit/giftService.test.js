const {
  getAllGifts, getGiftById, createGift, updateGift, deleteGift,
} = require('../../src/services/giftService');

describe('giftService', () => {
  describe('getAllGifts', () => {
    test('возвращает пустой массив, если подарков нет', async () => {
      const gifts = await getAllGifts();

      expect(gifts).toHaveLength(0);
    });

    test('возвращает все подарки, отсортированные по id', async () => {
      await createGift({ title: 'Ёлка', priceInPoints: 50 });
      await createGift({ title: 'Сани', priceInPoints: 80 });
      await createGift({ title: 'Коньки', priceInPoints: 30 });

      const gifts = await getAllGifts();

      expect(gifts).toHaveLength(3);
      expect(gifts[0].id < gifts[1].id).toBe(true);
      expect(gifts[1].id < gifts[2].id).toBe(true);
    });
  });

  describe('getGiftById', () => {
    test('возвращает подарок по существующему id', async () => {
      const created = await createGift({ title: 'Подарок', priceInPoints: 40 });

      const gift = await getGiftById(created.id);

      expect(gift.title).toBe('Подарок');
    });

    test('возвращает null при несуществующем id', async () => {
      const gift = await getGiftById(9999);

      expect(gift).toBeNull();
    });
  });

  describe('createGift', () => {
    test('создаёт подарок с переданными полями и stock=10 по умолчанию', async () => {
      const data = { title: 'Мишка', description: 'Плюшевый', priceInPoints: 60 };

      const gift = await createGift(data);

      expect(gift.title).toBe('Мишка');
      expect(gift.priceInPoints).toBe(60);
      expect(gift.stock).toBe(10);
    });

    test('устанавливает imageUrl = "/images/default-gift.png", если поле не передано', async () => {
      const gift = await createGift({ title: 'Кубики', priceInPoints: 20 });

      expect(gift.imageUrl).toBe('/images/default-gift.png');
    });

    test('выбрасывает ошибку "Missing fields" без title или priceInPoints', async () => {
      await expect(createGift({ priceInPoints: 20 })).rejects.toThrow('Missing fields');
      await expect(createGift({ title: 'Без цены' })).rejects.toThrow('Missing fields');
    });

    test('выбрасывает ошибку "Price cannot be negative" при отрицательной цене', async () => {
      await expect(createGift({ title: 'Шар', priceInPoints: -5 })).rejects.toThrow('Price cannot be negative');
    });
  });

  describe('updateGift', () => {
    test('обновляет title, description, priceInPoints', async () => {
      const gift = await createGift({ title: 'Старое', description: 'Было', priceInPoints: 10 });

      const updated = await updateGift(gift.id, { title: 'Новое', description: 'Стало', priceInPoints: 99 });

      expect(updated.title).toBe('Новое');
      expect(updated.description).toBe('Стало');
      expect(updated.priceInPoints).toBe(99);
    });

    test('выбрасывает ошибку "Gift not found" при несуществующем id', async () => {
      await expect(updateGift(9999, { title: 'Нет' })).rejects.toThrow('Gift not found');
    });
  });

  describe('deleteGift', () => {
    test('удаляет подарок из БД', async () => {
      const gift = await createGift({ title: 'Временный', priceInPoints: 10 });

      await deleteGift(gift.id);

      expect(await getGiftById(gift.id)).toBeNull();
    });

    test('выбрасывает ошибку "Gift not found" при несуществующем id', async () => {
      await expect(deleteGift(9999)).rejects.toThrow('Gift not found');
    });
  });
});