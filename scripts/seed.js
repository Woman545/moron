require('dotenv').config();
const { sequelize, Gift } = require('../src/models');

(async () => {
  await sequelize.sync();
  if ((await Gift.count()) >= 5) { console.log('Сид уже есть'); return sequelize.close(); }
  await Gift.bulkCreate([
    { title: 'Плюшевый мишка', description: 'Мягкий и тёплый', priceInPoints: 30, stock: 10, imageUrl: '/images/default-gift.png' },
    { title: 'Коньки', description: 'Для зимнего катка', priceInPoints: 50, stock: 10, imageUrl: '/images/default-gift.png' },
    { title: 'Настольная игра', description: 'На весь вечер', priceInPoints: 40, stock: 10, imageUrl: '/images/default-gift.png' },
    { title: 'Наушники', description: 'Для музыки и уроков', priceInPoints: 80, stock: 10, imageUrl: '/images/default-gift.png' },
    { title: 'Самолёт на радиоуправлении', description: 'Мечта', priceInPoints: 120, stock: 10, imageUrl: '/images/default-gift.png' },
    { title: 'Набор для рисования', description: '100 мелков', priceInPoints: 25, stock: 10, imageUrl: '/images/default-gift.png' },
  ]);
  await sequelize.close();
})();