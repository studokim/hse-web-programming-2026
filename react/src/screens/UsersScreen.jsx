import { useState } from 'react';
import { plans, actionableStatuses } from '../lib/data.js';
import { userName } from '../lib/format.js';
import { cx } from '../lib/cx.js';
import UserRow from '../components/UserRow.jsx';
import Modal from '../components/Modal.jsx';
import m from '../styles/Modal.module.css';
import s from '../styles/UsersTable.module.css';

// Экран «Пользователи»: фильтр, поиск, таблица, диалоги оплаты и отката.
export default function UsersScreen({ params, users, mutate }) {
  const [search, setSearch] = useState('');
  const [pay, setPay] = useState(null);
  const [revoke, setRevoke] = useState(null);

  const filter = params.get('filter') === 'action';
  const actionable = user => actionableStatuses.includes(user.premium_status.status);
  const base = filter ? users.filter(actionable) : users;
  const query = search.trim().toLowerCase().replace(/^@/, '');
  const visible = query ? base.filter(user => user.username?.toLowerCase().includes(query)) : base;
  const counts = { action: users.filter(actionable).length, total: users.length };
  const foot = query
    ? `Найдено ${visible.length} среди ${base.length} загруженных`
    : `Показано ${visible.length} из ${base.length}`;

  const rows = [];
  let group;
  for (const user of visible) {
    const requiresAction = actionable(user);
    if (group !== requiresAction) {
      group = requiresAction;
      rows.push(
        <div key={`group-${requiresAction}`} className={cx(s.grouprow, requiresAction && s['grouprow--action'])}>
          <span className={s['grouprow__name']}>{requiresAction ? 'Требуют действий' : 'Без действий'}</span>
        </div>,
      );
    }
    rows.push(
      <UserRow key={user.owner_id} user={user}
        onPay={() => setPay({ user, invoices: user.open_invoices.filter(invoice => invoice.status === 'open' && invoice.clicked_at) })}
        onNotReceived={() => mutate(user.owner_id, 'payment-not-received')}
        onRevoke={() => setRevoke(user)} />,
    );
  }

  return (
    <main className="page">
      <div className="page__head"><h1 className="page__title">Пользователи</h1></div>
      <div className={s.toolbar}>
        <fieldset className={s.seg}>
          <legend className="visually-hidden">Фильтр пользователей</legend>
          <a className={cx(s['seg__item'], filter && s['is-active'])} aria-current={filter ? 'page' : undefined}
            href="#/users?filter=action">
            Требуют действий<span className={s['seg__count']}>{counts.action}</span>
          </a>
          <a className={cx(s['seg__item'], !filter && s['is-active'])} aria-current={!filter ? 'page' : undefined}
            href="#/users">
            Все<span className={s['seg__count']}>{counts.total}</span>
          </a>
        </fieldset>
        <label className={s.search}>
          <i className="bi bi-search" aria-hidden="true" />
          <input className={cx('input', s.searchInput)} type="search" placeholder="Найти по username"
            aria-label="Найти по username среди загруженных пользователей"
            value={search} onChange={event => setSearch(event.target.value)} />
        </label>
      </div>
      <section className={s.tablecard} aria-label="Список пользователей">
        {visible.length > 0 && (
          <div className={cx(s.tablegrid, s.tablehead)} aria-hidden="true">
            <span>Пользователь</span><span>Статус</span><span>Обновлён</span><span>Онлайн</span><span>Премиум</span><span>Действие</span><span />
          </div>
        )}
        {rows.length > 0 ? rows : (
          <div className={s.emptywrap}>
            <div className={s.empty}>
              <span className={s.empty__icon}><i className="bi bi-inbox" aria-hidden="true" /></span>
              <h2 className={s.empty__title}>{query ? 'Среди загруженных пользователей совпадений нет' : 'Пользователей нет'}</h2>
            </div>
          </div>
        )}
      </section>
      <div className={s.tablefoot}>{foot}</div>

      {pay && (
        <Modal title={`Подтвердить оплату у ${userName(pay.user)}?`} onClose={() => setPay(null)}
          actions={<>
            <button className={cx('btn', 'btn--secondary', m.dialogAction)} type="button" onClick={() => setPay(null)}>Отмена</button>
            <button className={cx('btn', 'btn--primary', m.dialogAction)} type="submit" form="pay-form">Подтвердить оплату</button>
          </>}>
          <form id="pay-form" onSubmit={event => {
            event.preventDefault();
            mutate(pay.user.owner_id, 'confirm-payment');
            setPay(null);
          }}>
            <fieldset className={m.dialogFieldset}>
              <legend>Выберите оплаченный счёт</legend>
              {pay.invoices.map(invoice => (
                <label key={invoice.id} className={m.payopt}>
                  <input type="radio" name="invoice" value={invoice.id} required />
                  {plans[invoice.plan]} · {invoice.yk_ref}
                </label>
              ))}
            </fieldset>
          </form>
        </Modal>
      )}

      {revoke && (
        <Modal title={`Откатить премиум у ${userName(revoke)}?`} onClose={() => setRevoke(null)}
          actions={<>
            <button className={cx('btn', 'btn--secondary', m.dialogAction)} type="button" onClick={() => setRevoke(null)}>Отмена</button>
            <button className={cx('btn', 'btn--primary', m.dialogAction)} type="submit" form="revoke-form">Откатить премиум</button>
          </>}>
          <form id="revoke-form" onSubmit={event => {
            event.preventDefault();
            mutate(revoke.owner_id, 'revoke-premium');
            setRevoke(null);
          }}>
            <p className={m.dialogText}>Премиум отключится, а изменение сохранится в истории.</p>
          </form>
        </Modal>
      )}
    </main>
  );
}
