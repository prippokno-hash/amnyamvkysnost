exports.handler = async (event, context) => {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  const ADMIN_TG_ID = process.env.ADMIN_TG_ID;

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { user, cart, total, date, orderNumber } = JSON.parse(event.body);
    
    // 1. Формируем сообщение для АДМИНА
    let adminMessage = `🔔 НОВЫЙ ЗАКАЗ #${orderNumber}!\n\nКлиент: @${user.username}\nДата доставки: ${date}\n\n`;
    cart.forEach(item => adminMessage += `• ${item.title} — ${item.qty} шт.\n`);
    adminMessage += `\n💰 Итого: ${total} BYN\n💵 Оплата при получении`;

    // 2. Формируем сообщение для КЛИЕНТА
    let clientMessage = `✅ Ваш заказ #${orderNumber} принят!\n\n`;
    clientMessage += `Дата доставки: ${date}\n\n`;
    cart.forEach(item => clientMessage += `• ${item.title} — ${item.qty} шт.\n`);
    clientMessage += `\n💰 К оплате при получении: ${total} BYN\n\n`;
    clientMessage += `Администратор скоро свяжется с вами для уточнения деталей. Спасибо за заказ!`;

    // Отправка админу
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: ADMIN_TG_ID, text: adminMessage })
    });

    // Отправка клиенту (если у него есть ID)
    if (user.id) {
        await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: user.id, text: clientMessage })
        });
    }

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
