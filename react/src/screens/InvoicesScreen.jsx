import { useState } from 'react';
import { plans } from '../lib/data.js';
import { userName } from '../lib/format.js';
import { cx } from '../lib/cx.js';
import ContextCard from '../components/ContextCard.jsx';
import Notice from '../components/Notice.jsx';
import Field from '../components/Field.jsx';
import s from '../styles/InvoicesScreen.module.css';

const YK_PATTERN = 'https://yookassa\\.ru/my/i/[0-9A-Za-z]+/l';
const YK_PLACEHOLDER = 'https://yookassa.ru/my/i/<id>/l';
const YK_TITLE = 'https://yookassa.ru/my/i/<id>/l — только латинские буквы и цифры в ID';
const FIELDS = [['calendar_month', 'Календарный месяц'], ['three_months', 'Три месяца'], ['year', 'Год']];

// Экран «Счета»: форма ссылок ЮКассы + карточка контекста пользователя.
export default function InvoicesScreen({ params, users, navigate }) {
  const owner = params.get('owner');
  const user = users.find(item => item.owner_id === owner);
  const [values, setValues] = useState({ calendar_month: '', three_months: '', year: '' });

  if (!user) {
    return (
      <main className="page">
        <div className="page__head">
          <div>
            <div className="page__eyebrow"><a className="linkbtn" href="#/users">← Назад</a></div>
            <h1 className="page__title">Счета</h1>
          </div>
        </div>
        <Notice>Пользователь не найден. Вернитесь к списку и выберите другого.</Notice>
      </main>
    );
  }

  const active = user.premium_status.status === 'premium_active';
  const setValue = (name, value) => setValues(prev => ({ ...prev, [name]: value }));

  return (
    <main className="page">
      <div className="page__head">
        <div>
          <div className="page__eyebrow"><a className="linkbtn" href="#/users">← Назад</a></div>
          <h1 className="page__title">Счета для {userName(user)}</h1>
        </div>
      </div>
      <div className={s['invoice-layout']}>
        <section className={cx('card', s.formcard)}>
          <h2 className={s['formcard__title']}>Ссылки на счета в ЮКассе</h2>
          <p className={s['formcard__lead']}>
            Формат: <code className="code">https://yookassa.ru/my/i/&lt;id&gt;/l</code>, где ID — только латинские буквы и цифры.
          </p>
          <form onSubmit={event => {
            event.preventDefault();
            if (!active) navigate('#/users');
          }}>
            <div className={s['formcard__fields']}>
              {FIELDS.map(([name, label]) => (
                <Field key={name} label={label} htmlFor={name}>
                  <div className="field__control">
                    <input className="input" id={name} name={name} type="url" pattern={YK_PATTERN}
                      placeholder={YK_PLACEHOLDER} title={YK_TITLE} required
                      value={values[name]} onChange={event => setValue(name, event.target.value)} readOnly={active} />
                  </div>
                </Field>
              ))}
            </div>
            {active && <Notice className={s.formNotice}>Премиум активен. Обновление счетов сейчас недоступно.</Notice>}
            <div className={s['formcard__actions']}>
              <a className={cx('btn', 'btn--secondary', s.formcardAction)} href="#/users">Отмена</a>
              <button className={cx('btn', 'btn--primary', s.formcardAction)} type="submit" disabled={active}>Обновить счета</button>
            </div>
          </form>
        </section>
        <div className={s.sidecol}>
          <ContextCard user={user} />
        </div>
      </div>
    </main>
  );
}
