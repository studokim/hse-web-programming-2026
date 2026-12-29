// Доменные данные приложения: планы подписки, статусы, демо-датасет.

export const DAY = 86400000;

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

export const accountSeed = { login: 'admin', password: 'admin1234' };
export const totpSecret = 'JBSW Y3DP EHPK 3PXP';

// Демо-пользователи: даты считаются от момента первого запуска,
// чтобы таблица выглядела «живой» при любом старте.
export function buildSeedUsers(now = Date.now()) {
  const iso = ms => new Date(ms).toISOString();
  const invoice = (id, plan, ref, clicked) => ({
    id, plan, yk_ref: ref, status: 'open',
    clicked_at: clicked ? iso(now - 3 * 3600000) : null,
  });
  return [
    {
      owner_id: '515002334', username: 'maria_k', account_number: 101,
      last_seen_at: iso(now - 25 * 60000),
      premium_status: { status: 'awaiting_invoices', updated_at: iso(now - 2 * DAY), premium_from: null, premium_until: null },
      open_invoices: [],
    },
    {
      owner_id: '515002917', username: 'oleg_p', account_number: 102,
      last_seen_at: iso(now - 26 * 3600000),
      premium_status: { status: 'awaiting_invoices', updated_at: iso(now - 4 * DAY), premium_from: null, premium_until: null },
      open_invoices: [],
    },
    {
      owner_id: '515003102', username: 'dina_s', account_number: 103,
      last_seen_at: iso(now - 3 * 3600000),
      premium_status: { status: 'checking_payment', updated_at: iso(now - 6 * 3600000), premium_from: null, premium_until: null },
      open_invoices: [
        invoice('inv-103-m', 'calendar_month', 'YK-103-M01', true),
        invoice('inv-103-y', 'year', 'YK-103-Y01', false),
      ],
    },
    {
      owner_id: '515003458', username: 'vlad_t', account_number: 104,
      last_seen_at: iso(now - 40 * 60000),
      premium_status: { status: 'checking_payment', updated_at: iso(now - 9 * 3600000), premium_from: null, premium_until: null },
      open_invoices: [invoice('inv-104-3m', 'three_months', 'YK-104-Q01', true)],
    },
    {
      owner_id: '515003771', username: 'anna_r', account_number: 105,
      last_seen_at: iso(now - 3 * DAY),
      premium_status: { status: 'expired', updated_at: iso(now - 3 * DAY), premium_from: iso(now - 65 * DAY), premium_until: iso(now - 5 * DAY) },
      open_invoices: [],
    },
    {
      owner_id: '515004023', username: 'kostya_m', account_number: 106,
      last_seen_at: iso(now - 5 * 3600000),
      premium_status: { status: 'invoices_sent', updated_at: iso(now - 20 * 3600000), premium_from: null, premium_until: null },
      open_invoices: [
        invoice('inv-106-m', 'calendar_month', 'YK-106-M01', false),
        invoice('inv-106-3m', 'three_months', 'YK-106-Q01', false),
        invoice('inv-106-y', 'year', 'YK-106-Y01', false),
      ],
    },
    {
      owner_id: '515004180', username: 'lena_v', account_number: null,
      last_seen_at: iso(now - 12 * DAY),
      premium_status: { status: 'invoices_sent', updated_at: iso(now - 8 * DAY), premium_from: null, premium_until: null },
      open_invoices: [invoice('inv-180-m', 'calendar_month', 'YK-180-M01', false)],
    },
    {
      owner_id: '515004322', username: 'grisha_d', account_number: 108,
      last_seen_at: iso(now - 90 * 60000),
      premium_status: { status: 'premium_active', updated_at: iso(now - DAY), premium_from: iso(now - DAY), premium_until: iso(now + 29 * DAY) },
      open_invoices: [],
    },
  ];
}

// Рабочий набор данных приложения: один массив, живёт в памяти модуля,
// пока страница не перезагружена (персистентность вернётся с LocalStorage).
export const users = buildSeedUsers();
