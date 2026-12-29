import { statuses } from '../lib/data.js';
import { date, day, userName } from '../lib/format.js';
import { cx } from '../lib/cx.js';
import Avatar from './Avatar.jsx';
import Badge from './Badge.jsx';
import s from '../styles/ContextCard.module.css';

export default function ContextCard({ user }) {
  const premium = user.premium_status;
  const [text, color, symbol] = statuses[premium.status];

  return (
    <section className={cx('card', s.ctx)} aria-label="Контекст пользователя">
      <div className={s.ctx__user}>
        <Avatar>{user.username?.[0]?.toUpperCase() || '—'}</Avatar>
        <div>
          <h2 className={s.ctx__name}>{userName(user)}</h2>
          <p className={s.ctx__meta}>
            {user.account_number === null ? 'Без номера' : `#${user.account_number}`}
            {' '}· Онлайн: {date(user.last_seen_at)}
          </p>
        </div>
      </div>
      <div className={s['ctx-section']}>
        <h3 className={s['ctx-label']}>Подписка</h3>
        <div className={s['ctx-status']}>
          <Badge color={color} symbol={symbol}>{text}</Badge>
          <p className={s['ctx-desc']}>Обновлено: {date(premium.updated_at)}</p>
        </div>
        <div className={s.kv}>
          <span className={s['kv__k']}>Премиум</span>
          <span className={s['kv__v']}>
            {premium.premium_until
              ? `с ${date(premium.premium_from, day)} до ${date(premium.premium_until, day)}`
              : 'Не активен'}
          </span>
        </div>
      </div>
      <p className="notice notice--muted">
        <i className="bi bi-info-circle" aria-hidden="true" />
        <span>
          {user.open_invoices.length
            ? 'Если ссылки не изменились, перевыставьте счета в ЮКассе и сохраните те же ссылки.'
            : 'Это первое выставление. Сохраните ссылки на все три периода.'}
        </span>
      </p>
    </section>
  );
}
