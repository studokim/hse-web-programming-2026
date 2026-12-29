// Сессия администратора: живёт в LocalStorage (через store) 7 дней,
// поэтому переживает переходы между страницами.

import { DAY, accountSeed } from './data.js';
import { store } from './store.js';

export const session = {
  get() {
    const value = store.get('session');
    return value && value.expires > Date.now() ? value : null;
  },
  start() {
    store.set('session', { login: store.get('account', {}).login || accountSeed.login, expires: Date.now() + 7 * DAY });
  },
  end() { store.remove('session'); },
};

// Гард защищённых экранов: без живой сессии — редирект на вход.
export function requireSession() {
  const value = session.get();
  if (!value) location.replace('login.html');
  return value;
}
