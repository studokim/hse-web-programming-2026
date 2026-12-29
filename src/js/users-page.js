// Экран «Пользователи»: таблица из шаблонов, фильтры, поиск, действия над пользователем.

import { $, $$ } from './dom.js';
import { DAY, plans, statuses, actionableStatuses, users } from './data.js';
import { date, day, time, userName, enc } from './format.js';

// Перерисовка таблицы — назначается в initUsersPage, чтобы
// действия над пользователем обновляли экран без перезагрузки страницы.
let redraw = () => {};

function confirmPayment(user, clicked) {
  const dialog = $('#pay-dialog');
  $('#pay-title', dialog).textContent = `Подтвердить оплату у ${userName(user)}?`;
  const choices = $('#pay-choices', dialog);
  choices.replaceChildren(...clicked.map(invoice => {
    const label = document.createElement('label');
    label.className = 'payopt';
    const input = document.createElement('input');
    Object.assign(input, { type: 'radio', name: 'invoice', value: invoice.id, required: true });
    label.append(input, `${plans[invoice.plan]} · ${invoice.yk_ref}`);
    return label;
  }));
  $('form', dialog).onsubmit = event => {
    event.preventDefault();
    mutate(user.owner_id, 'confirm-payment');
  };
  dialog.showModal();
}

function openRevoke(user) {
  const dialog = $('#revoke-dialog');
  $('#revoke-title', dialog).textContent = `Откатить премиум у ${userName(user)}?`;
  $('form', dialog).onsubmit = event => {
    event.preventDefault();
    mutate(user.owner_id, 'revoke-premium');
  };
  dialog.showModal();
}

function mutate(owner, action) {
  const user = users.find(item => item.owner_id === owner);
  const premium = user.premium_status;
  const now = new Date().toISOString();
  if (action === 'confirm-payment') {
    premium.status = 'premium_active';
    premium.premium_from = now;
    premium.premium_until = new Date(Date.now() + 30 * DAY).toISOString();
    premium.updated_at = now;
    user.open_invoices = [];
  } else if (action === 'payment-not-received') {
    premium.status = 'expired';
    premium.updated_at = now;
    user.open_invoices = user.open_invoices.map(invoice => ({ ...invoice, clicked_at: null }));
  } else if (action === 'revoke-premium') {
    premium.status = 'expired';
    premium.premium_until = null;
    premium.updated_at = now;
  }
  redraw();
}

function userRow(template, user) {
  const row = template.content.firstElementChild.cloneNode(true);
  const cell = field => $(`[data-field="${field}"]`, row);
  const premium = user.premium_status;
  const status = premium.status;
  const [text, color, symbol, subtitle] = statuses[status];
  cell('avatar').textContent = user.username?.[0]?.toUpperCase() || '—';
  cell('name').textContent = userName(user);
  cell('id').textContent = user.account_number === null ? 'Без номера' : `#${user.account_number}`;
  const badge = cell('status-badge');
  badge.classList.add(`badge--${color}`);
  $('i', badge).classList.add(`bi-${symbol}`);
  cell('status-text').textContent = text;
  const clicked = user.open_invoices.filter(invoice => invoice.status === 'open' && invoice.clicked_at);
  const subs = clicked.map(invoice => `${plans[invoice.plan]} · ${invoice.yk_ref}`).join(', ');
  const caption = status === 'checking_payment' ? (subs || 'Нет открытых пользователем счетов') : (subtitle || '');
  cell('status-sub').textContent = caption;
  cell('status-cell').title = caption;
  cell('updated').textContent = date(premium.updated_at, day);
  if (premium.updated_at) {
    const updatedTime = cell('updated-time');
    updatedTime.textContent = date(premium.updated_at, time);
    updatedTime.hidden = false;
  }
  cell('online').textContent = date(user.last_seen_at);
  const premiumCell = cell('premium-cell');
  if (premium.premium_until) {
    cell('premium-until').textContent = `до ${date(premium.premium_until, day)}`;
    cell('premium-from').textContent = `с ${date(premium.premium_from, day)}`;
  } else {
    premiumCell.textContent = '—';
    premiumCell.className = 'cell-dash';
  }
  const invoicesRef = `invoices-first.html#owner=${enc(user.owner_id)}`;
  const actionLink = cell('action-link');
  const actionPay = cell('action-pay');
  if (status === 'expired' || status === 'awaiting_invoices') {
    actionLink.href = invoicesRef;
    actionLink.hidden = false;
  } else actionLink.hidden = true;
  const hasPayment = status === 'checking_payment' && clicked.length > 0;
  if (hasPayment) actionPay.addEventListener('click', () => confirmPayment(user, clicked));
  else actionPay.hidden = true;
  const actionCell = cell('action-cell');
  if (actionLink.hidden && actionPay.hidden) {
    actionCell.textContent = '—';
    actionCell.className = 'cell-dash';
  }
  cell('menu-invoices').href = invoicesRef;
  $('summary', row).setAttribute('aria-label', `Действия с ${userName(user)}`);
  if (status === 'checking_payment') {
    const notReceived = cell('menu-not-received');
    notReceived.hidden = false;
    notReceived.addEventListener('click', () => mutate(user.owner_id, 'payment-not-received'));
  }
  if (status === 'premium_active') {
    const revokeButton = cell('menu-revoke');
    revokeButton.hidden = false;
    revokeButton.addEventListener('click', () => openRevoke(user));
  }
  return row;
}

export function initUsersPage() {
  const view = $('#view');
  const filter = location.hash === '#action-required';
  addEventListener('hashchange', () => location.reload());
  const items = users;
  for (const item of $$('.seg__item', view)) {
    const action = item.dataset.filter === 'action';
    item.classList.toggle('is-active', action === filter);
    if (action === filter) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  const table = $('.tablecard', view);
  const heading = table.firstElementChild;
  const foot = $('.tablefoot', view);
  const search = $('input[type=search]', view);
  const rowTemplate = $('#user-row-template');
  const groupTemplate = $('#user-group-template');
  const emptyTemplate = $('#users-empty-template');

  function draw() {
    const counts = {
      action_required: items.filter(user => actionableStatuses.includes(user.premium_status.status)).length,
      total: items.length,
    };
    for (const item of $$('.seg__item', view)) {
      $('.seg__count', item).textContent = counts[item.dataset.filter === 'action' ? 'action_required' : 'total'];
    }
    const appbarCount = $('#users-count');
    if (appbarCount) appbarCount.textContent = counts.action_required;
    const query = search.value.trim().toLowerCase().replace(/^@/, '') || '';
    const visible = query ? items.filter(item => item.username?.toLowerCase().includes(query)) : items;
    const rows = [];
    let group;
    for (const user of visible) {
      const actionable = actionableStatuses.includes(user.premium_status.status);
      if (group !== actionable) {
        group = actionable;
        const groupRow = groupTemplate.content.firstElementChild.cloneNode(true);
        $('.grouprow__name', groupRow).textContent = actionable ? 'Требуют действий' : 'Без действий';
        rows.push(groupRow);
      }
      rows.push(userRow(rowTemplate, user));
    }
    if (!rows.length) {
      const block = emptyTemplate.content.firstElementChild.cloneNode(true);
      $('.empty__title', block).textContent = query ? 'Среди загруженных пользователей совпадений нет' : 'Пользователей нет';
      rows.push(block);
    }
    table.replaceChildren(heading, ...rows);
    heading.hidden = !visible.length;
    foot.textContent = query
      ? `Найдено ${visible.length} среди ${items.length} загруженных`
      : `Показано ${items.length} из ${counts[filter ? 'action_required' : 'total']}`;
  }

  search.addEventListener('input', draw);
  redraw = draw;
  draw();
}
