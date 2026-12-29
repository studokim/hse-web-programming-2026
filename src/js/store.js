// Хранилище данных приложения: JSON в LocalStorage с префиксом 'fropti.admin.',
// поэтому данные переживают переходы между страницами.
//
// seed() пишется только при отсутствии 'seeded' — при следующих запусках
// даты демо-датасета не «прыгают», а смены (оплаты, откаты) сохраняются.

import { accountSeed, totpSecret, buildSeedUsers } from './data.js';

const PREFIX = 'fropti.admin.';

export const store = {
  get(key, fallback) {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  },
  set(key, value) { localStorage.setItem(PREFIX + key, JSON.stringify(value)); },
  remove(key) { localStorage.removeItem(PREFIX + key); },
};

export function seed() {
  if (store.get('seeded')) return;
  store.set('account', accountSeed);
  store.set('totp_secret', totpSecret);
  store.set('users', buildSeedUsers());
  store.set('seeded', true);
}
