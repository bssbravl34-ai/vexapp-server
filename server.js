const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const cors = require('cors');

// ВСТАВЬТЕ ВАШ ТОКЕН СЮДА
const bot = new TelegramBot('9051273569:AAHSfDGdr2kT2loRmeonkoYgX8lGV4xT4vc', { polling: true });
const app = express();
app.use(cors());
app.use(express.json());

// Временное хранилище балансов
const usersDB = {};

app.get('/api/user/:id', (req, res) => {
  const id = req.params.id;
  if (!usersDB[id]) usersDB[id] = 0;
  res.json({ id, balance: usersDB[id] });
});

app.post('/api/buy', async (req, res) => {
  const { userId } = req.body;
  const amount = 100;
  const price = 1; // 1 звезда для теста

  try {
    const link = await bot.createInvoiceLink({
      title: `${amount} алмазов`,
      description: 'Пополнение',
      payload: `buy_${userId}_${amount}`,
      currency: 'XTR',
      prices: [{ label: 'Алмазы', amount: price }],
    });
    res.json({ link });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, 'Привет! Открой меню, чтобы играть!');
});

bot.on('pre_checkout_query', (query) => {
  bot.answerPreCheckoutQuery(query.id, true);
});

bot.on('successful_payment', (msg) => {
  const payload = msg.successful_payment.invoice_payload;
  if (payload.startsWith('buy_')) {
    const parts = payload.split('_');
    const userId = parts[1];
    const amount = parseInt(parts[2]);
    if (!usersDB[userId]) usersDB[userId] = 0;
    usersDB[userId] += amount;
    bot.sendMessage(msg.chat.id, `✅ Оплата прошла! Начислено ${amount} алмазов.`);
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log('Сервер работает!');
});