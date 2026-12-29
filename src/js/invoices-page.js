// Экран «Счета»: форма ссылок ЮКассы + карточка контекста пользователя.

import { $, message } from './dom.js';
import { plans, statuses } from './data.js';
import { store } from './store.js';
import { requireSession } from './session.js';
import { date, day, userName } from './format.js';

export function initInvoicesPage() {
  if (!requireSession()) return;
  const owner = new URLSearchParams(location.hash.slice(1)).get('owner');
  if (!owner) { location.replace('users.html'); return; }
  const users = store.get('users', []);
  const user = users.find(item => item.owner_id === owner);
  if (!user) { location.replace('users.html'); return; }
  $('.page__title').textContent = `Счета для ${userName(user)}`;

  const form = $('form', $('.formcard'));
  const error = $('.notice', form);
  const inputs = Object.keys(plans).map(plan => $('#' + plan));
  if (user.premium_status.status === 'premium_active') {
    $('button[type=submit]', form).disabled = true;
    for (const input of inputs) input.readOnly = true;
    message(error, 'Премиум активен. Обновление счетов сейчас недоступно.');
  }
  // TODO: сохранить URL счетов на бэкенде (PUT /users/{owner}/invoices), когда он появится.
  form.addEventListener('submit', event => {
    event.preventDefault();
    message(error);
    location.href = 'users.html';
  });

  const context = $('.ctx');
  $('[data-field="avatar"]', context).textContent = user.username?.[0]?.toUpperCase() || '—';
  $('[data-field="name"]', context).textContent = userName(user);
  $('[data-field="meta"]', context).textContent = `${user.account_number === null ? 'Без номера' : `#${user.account_number}`} · Онлайн: ${date(user.last_seen_at)}`;
  const [text, color, symbol] = statuses[user.premium_status.status];
  const badge = $('[data-field="badge"]', context);
  badge.classList.add(`badge--${color}`);
  $('i', badge).classList.add(`bi-${symbol}`);
  $('[data-field="badge-text"]', context).textContent = text;
  $('[data-field="updated"]', context).textContent = `Обновлено: ${date(user.premium_status.updated_at)}`;
  $('[data-field="premium"]', context).textContent = user.premium_status.premium_until
    ? `с ${date(user.premium_status.premium_from, day)} до ${date(user.premium_status.premium_until, day)}`
    : 'Не активен';
  $('[data-field="hint-text"]', context).textContent = user.open_invoices.length
    ? 'Если ссылки не изменились, перевыставьте счета в ЮКассе и сохраните те же ссылки.'
    : 'Это первое выставление. Сохраните ссылки на все три периода.';
}
