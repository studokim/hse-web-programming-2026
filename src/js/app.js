// Точка входа: запуск нужного экрана по data-screen и общий каркас защищённых страниц.

import { initAuthPage } from './auth-page.js';
import { initUsersPage } from './users-page.js';
import { initInvoicesPage } from './invoices-page.js';
import { $ } from './dom.js';
import { actionableStatuses, users } from './data.js';

function initAppBar() {
  $('#admin-login').textContent = 'admin';
  $('.appbar').hidden = false;
  const count = $('#users-count');
  if (count) {
    count.textContent = users
      .filter(user => actionableStatuses.includes(user.premium_status.status)).length;
  }
  $('#logout').addEventListener('click', () => {
    location.replace('login.html');
  });
  $('#open-api')?.addEventListener('click', () => $('#api-dialog').showModal());
}

// Закрытие диалогов по кнопкам с data-close.
document.addEventListener('click', event => {
  const closer = event.target.closest('[data-close]');
  if (closer) closer.closest('dialog').close();
});

switch (document.body.dataset.screen) {
  case 'login':
  case 'register':
    initAuthPage(document.body.dataset.screen);
    break;
  case 'users':
    initAppBar();
    initUsersPage();
    break;
  case 'invoices':
    initAppBar();
    initInvoicesPage();
    break;
}
