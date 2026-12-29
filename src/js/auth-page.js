// Экраны входа и регистрации (шаг 1 — пароль, шаг 2 — одноразовый код).

import { $, message } from './dom.js';
import { accountSeed, totpSecret } from './data.js';

export function initAuthPage(kind) {
  const register = kind === 'register';
  const card = $('.auth-card');
  const errorBox = $('.notice', card);
  const password = $('#password');
  const eye = $('.password-toggle', card);

  eye.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
  });

  $('form', card).addEventListener('submit', event => {
    event.preventDefault();
    message(errorBox);
    if (register) {
      showTotpStep(true);
    } else {
      if ($('#login').value !== accountSeed.login) {
        message(errorBox, 'Неверный логин или пароль.');
        return;
      }
      showTotpStep(false);
    }
  });

  const totpCard = $('#totp-card');
  const totpError = $('.notice', totpCard);
  const totpForm = $('form', totpCard);

  $('.secret__copy', totpCard)?.addEventListener('click', async event => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText($('#totp-secret', totpCard).textContent.replaceAll(' ', ''));
    } catch {
      message(totpError, 'Не удалось скопировать секрет. Скопируйте его вручную.');
      return;
    }
    button.textContent = 'Скопировано';
  });

  totpForm.addEventListener('submit', event => {
    event.preventDefault();
    message(totpError);
    location.replace('users.html');
  });

  function showTotpStep(setup) {
    card.hidden = true;
    totpCard.hidden = false;
    totpCard.classList.toggle('auth-card--wide', setup);
    if (setup) $('#totp-secret', totpCard).textContent = totpSecret;
    $('input', totpForm).focus();
  }

  (register ? password : $('#login')).focus();
}
