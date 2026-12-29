// Сессия администратора: живёт в LocalStorage (через store) 7 дней.
// Гард защищённых экранов делает роутер в App.jsx (рендер логина на месте).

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
