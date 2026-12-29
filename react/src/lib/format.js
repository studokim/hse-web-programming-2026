// Форматирование дат и имён пользователей.

const full = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
const day = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' });
const time = new Intl.DateTimeFormat('ru-RU', { timeStyle: 'short' });

export const date = (value, formatter = full) => value ? formatter.format(new Date(value)) : '—';
export { day, time };

export const userName = user => user.username ? `@${user.username}` : 'Без username';
export const enc = encodeURIComponent;
