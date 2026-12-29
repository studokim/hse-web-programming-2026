import { useState } from 'react';
import { plans, statuses } from '../lib/data.js';
import { date, day, time, userName, enc } from '../lib/format.js';
import { cx } from '../lib/cx.js';
import Avatar from './Avatar.jsx';
import Badge from './Badge.jsx';
import s from '../styles/UsersTable.module.css';

// Строка таблицы пользователей; порядок ячеек важен для mobile-grid (nth-child).
export default function UserRow({ user, onPay, onNotReceived, onRevoke }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const premium = user.premium_status;
  const status = premium.status;
  const [text, color, symbol, subtitle] = statuses[status];
  const clicked = user.open_invoices.filter(invoice => invoice.status === 'open' && invoice.clicked_at);
  const subs = clicked.map(invoice => `${plans[invoice.plan]} · ${invoice.yk_ref}`).join(', ');
  const caption = status === 'checking_payment' ? (subs || 'Нет открытых пользователем счетов') : (subtitle || '');
  const invoicesRef = `#/invoices?owner=${enc(user.owner_id)}`;
  const canLink = status === 'expired' || status === 'awaiting_invoices';
  const canPay = status === 'checking_payment' && clicked.length > 0;

  return (
    <article className={cx(s.trow, s.tablegrid)}>
      <div className={s['cell-user']}>
        <Avatar>{user.username?.[0]?.toUpperCase() || '—'}</Avatar>
        <div>
          <div className={s['cell-user__name']}>{userName(user)}</div>
          <div className={s['cell-user__id']}>{user.account_number === null ? 'Без номера' : `#${user.account_number}`}</div>
        </div>
      </div>
      <div className={s['cell-status']} title={caption}>
        <Badge color={color} symbol={symbol}>{text}</Badge>
        <span className={s['cell-sub']}>{caption}</span>
      </div>
      <div>
        <div className={s['cell-date']}>{date(premium.updated_at, day)}</div>
        {premium.updated_at && <div className={s['cell-time']}>{date(premium.updated_at, time)}</div>}
      </div>
      <div className={s['cell-online']}>{date(user.last_seen_at)}</div>
      {premium.premium_until ? (
        <div>
          <div className={s['cell-prem']}>до {date(premium.premium_until, day)}</div>
          <div className={s['cell-prem__sub']}>с {date(premium.premium_from, day)}</div>
        </div>
      ) : (
        <div className={s['cell-dash']}>—</div>
      )}
      <div className={canLink || canPay ? s['cell-action'] : s['cell-dash']}>
        {canLink && <a className={cx('btn', 'btn--primary', 'btn--sm', s.actionBtn)} href={invoicesRef}>Обновить счета</a>}
        {canPay && <button className={cx('btn', 'btn--primary', 'btn--sm', s.actionBtn)} type="button" onClick={onPay}>Подтвердить оплату</button>}
      </div>
      <div className={s['cell-end']}>
        <button className="iconbtn" type="button" aria-label={`Действия с ${userName(user)}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
          <i className="bi bi-three-dots-vertical" aria-hidden="true" />
        </button>
        {menuOpen && (
          <div className={cx(s.popover, s['popover--menu'])}>
            <a className={s['menu__item']} href={invoicesRef} onClick={() => setMenuOpen(false)}>Обновить счета</a>
            {status === 'checking_payment' && (
              <button className={s['menu__item']} type="button" onClick={() => { setMenuOpen(false); onNotReceived(); }}>Оплата не поступила</button>
            )}
            {status === 'premium_active' && (
              <button className={cx(s['menu__item'], s['menu__item--danger'])} type="button" onClick={() => { setMenuOpen(false); onRevoke(); }}>Откатить премиум</button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
