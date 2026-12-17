const { register } = require('../../src/services/authService');
const { createGift, getGiftById } = require('../../src/services/giftService');
const { createOrder, getUserOrders, cancelOrder } = require('../../src/services/orderService');
const { User, Order } = require('../../src/models');

let counter = 0;

async function prepare({ price = 30, stock = 10 } = {}) {
  counter += 1;
  const { user } = await register({ name: 'Тест', email: `u${counter}@mail.ru`, password: '123456' });
  const gift = await createGift({ title: `Подарок ${counter}`, priceInPoints: price, stock });
  return { user, gift };
}

describe('cancelOrder', () => {
  test('меняет статус на "cancelled", возвращает баллы и товар на склад', async () => {
    const { user, gift } = await prepare({ price: 30 });
    const order = await createOrder(user.id, gift.id);

    const cancelled = await cancelOrder(order.id, user.id);

    expect(cancelled.status).toBe('cancelled');
    const updatedUser = await User.findByPk(user.id);
    const updatedGift = await getGiftById(gift.id);
    expect(updatedUser.points).toBe(100);
    expect(updatedGift.stock).toBe(10);
  });

  test('выбрасывает ошибку "Cannot cancel delivered" для доставленного заказа', async () => {
    const { user, gift } = await prepare();
    const order = await createOrder(user.id, gift.id);
    await order.update({ status: 'delivered' });

    await expect(cancelOrder(order.id, user.id)).rejects.toThrow('Cannot cancel delivered');
  });

  test('выбрасывает ошибку "Already cancelled" при повторной отмене', async () => {
    const { user, gift } = await prepare();
    const order = await createOrder(user.id, gift.id);
    await cancelOrder(order.id, user.id);

    await expect(cancelOrder(order.id, user.id)).rejects.toThrow('Already cancelled');
  });

  test('выбрасывает ошибку "Access denied" при попытке отменить чужой заказ', async () => {
    const owner = await prepare();
    const order = await createOrder(owner.user.id, owner.gift.id);
    const stranger = await prepare();

    await expect(cancelOrder(order.id, stranger.user.id)).rejects.toThrow('Access denied');
  });

  test('выбрасывает ошибку "Order not found" при несуществующем заказе', async () => {
    const { user } = await prepare();

    await expect(cancelOrder(9999, user.id)).rejects.toThrow('Order not found');
  });
});