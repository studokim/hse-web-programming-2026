// Доменные данные приложения: планы подписки и статусы премиума.

export const plans = {
  calendar_month: 'Календарный месяц',
  three_months: 'Три месяца',
  year: 'Год',
};

// [текст бейджа, цвет, иконка, подпись-пояснение]
export const statuses = {
  awaiting_invoices: ['Нужно выставить счета', 'warning', 'receipt', 'Новая регистрация'],
  checking_payment: ['Проверить ЮКассу', 'warning', 'hourglass-split'],
  expired: ['Истекла — выставить счета', 'warning', 'arrow-counterclockwise'],
  invoices_sent: ['Счета выставлены', 'neutral', 'receipt', 'Действий не требуется'],
  premium_active: ['Премиум активен', 'success', 'check-circle', 'Оплата подтверждена'],
};

export const actionableStatuses = ['awaiting_invoices', 'checking_payment', 'expired'];
