import { useEffect, useState } from 'react';
import { userName } from '../lib/format.js';
import { getUser, replaceInvoices, describeError } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import ContextCard from '../components/ContextCard.jsx';
import Notice from '../components/Notice.jsx';
import Field from '../components/Field.jsx';
import s from '../styles/InvoicesScreen.module.css';

const YK_PATTERN = 'https://yookassa\\.ru/my/i/[0-9A-Za-z]+/l';
const YK_PLACEHOLDER = 'https://yookassa.ru/my/i/<id>/l';
const YK_TITLE = 'https://yookassa.ru/my/i/<id>/l — только латинские буквы и цифры в ID';
const FIELDS = [['calendar_month', 'Календарный месяц'], ['three_months', 'Три месяца'], ['year', 'Год']];
const EMPTY = { calendar_month: '', three_months: '', year: '' };

// Экран «Счета»: форма ссылок ЮКассы + карточка контекста пользователя.
// Пользователь и вся история счетов загружаются с сервера (GET /users/{owner}).
export default function InvoicesScreen({ params, navigate, onReload, onSessionExpired }) {
  const owner = params.get('owner');
  const [detail, setDetail] = useState(null); // UserDetail с сервера
  const [state, setState] = useState('loading'); // loading | ready | notfound | error
  const [loadError, setLoadError] = useState('');
  const [values, setValues] = useState(EMPTY);
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Загрузка карточки пользователя; при размонтировании игнорируем ответ.
  useEffect(() => {
    let cancelled = false;
    setState('loading');
    getUser(owner)
      .then(data => {
        if (cancelled) return;
        setDetail(data);
        setState('ready');
      })
      .catch(error => {
        if (cancelled) return;
        if (error.code === 'unauthorized') {
          onSessionExpired();
          return;
        }
        setState(error.code === 'not_found' ? 'notfound' : 'error');
        setLoadError(describeError(error));
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  // Предзаполняем форму открытыми счетами с сервера.
  useEffect(() => {
    if (!detail) return;
    const open = plan => detail.invoices.find(invoice => invoice.plan === plan && invoice.status === 'open');
    setValues({
      calendar_month: open('calendar_month')?.url ?? '',
      three_months: open('three_months')?.url ?? '',
      year: open('year')?.url ?? '',
    });
  }, [detail]);

  // Карточка контекста ждёт «плоский» пользовательский объект, как в списке.
  const user = detail ? { ...detail, open_invoices: detail.invoices.filter(invoice => invoice.status === 'open') } : null;
  const active = user?.premium_status?.status === 'premium_active';
  const setValue = (name, value) => setValues(prev => ({ ...prev, [name]: value }));

  const submit = async event => {
    event.preventDefault();
    if (active) return;
    setSubmitting(true);
    setNotice('');
    try {
      await replaceInvoices(owner, values);
      onReload();
      navigate('#/users');
    } catch (error) {
      if (error.code === 'unauthorized') onSessionExpired();
      else setNotice(describeError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (state !== 'ready') {
    return (
      <main className="page">
        <div className="page__head">
          <div>
            <div className="page__eyebrow"><a className="linkbtn" href="#/users">← Назад</a></div>
            <h1 className="page__title">Счета</h1>
          </div>
        </div>
        {state === 'loading' && <p className="page__lead">Загрузка…</p>}
        {state === 'notfound' && <Notice>Пользователь не найден. Вернитесь к списку и выберите другого.</Notice>}
        {state === 'error' && <Notice>{loadError}</Notice>}
      </main>
    );
  }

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
          <form onSubmit={submit}>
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
            {notice && <Notice className={s.formNotice}>{notice}</Notice>}
            {active && <Notice className={s.formNotice}>Премиум активен. Обновление счетов сейчас недоступно.</Notice>}
            <div className={s['formcard__actions']}>
              <a className={cx('btn', 'btn--secondary', s.formcardAction)} href="#/users">Отмена</a>
              <button className={cx('btn', 'btn--primary', s.formcardAction)} type="submit" disabled={active || submitting}>
                {submitting ? 'Сохраняем…' : 'Обновить счета'}
              </button>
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
