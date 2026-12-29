// Точка входа: посев данных и запуск нужного экрана по data-screen.

import { seed } from './store.js';
import { initAuthPage } from './auth-page.js';
import { initUsersPage } from './users-page.js';
import { initInvoicesPage } from './invoices-page.js';
import { $ } from './dom.js';
import { actionableStatuses } from './data.js';
import { store } from './store.js';
import { session, requireSession } from './session.js';

function initAppBar() {
  $('#admin-login').textContent = session.get().login;
  $('.appbar').hidden = false;
  const count = $('#users-count');
  if (count) {
    count.textContent = store.get('users', [])
      .filter(user => actionableStatuses.includes(user.premium_status.status)).length;
  }
  $('#logout').addEventListener('click', () => {
    session.end();
    location.replace('login.html');
  });
  $('#open-api')?.addEventListener('click', () => $('#api-dialog').showModal());
}

// Закрытие диалогов по кнопкам с data-close.
document.addEventListener('click', event => {
  const closer = event.target.closest('[data-close]');
  if (closer) closer.closest('dialog').close();
});

seed();
switch (document.body.dataset.screen) {
  case 'login':
  case 'register':
    initAuthPage(document.body.dataset.screen);
    break;
  case 'users':
    if (!requireSession()) break;
    initAppBar();
    initUsersPage();
    break;
  case 'invoices':
    if (!requireSession()) break;
    initAppBar();
    initInvoicesPage();
    break;
}
