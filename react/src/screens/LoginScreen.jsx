import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import Notice from '../components/Notice.jsx';
import Field from '../components/Field.jsx';
import { store } from '../lib/store.js';
import { session } from '../lib/session.js';
import { cx } from '../lib/cx.js';
import a from '../styles/AuthLayout.module.css';

// Вход: шаг 1 — логин/пароль, шаг 2 — одноразовый код.
export default function LoginScreen({ onAuthed }) {
  const [step, setStep] = useState('password');
  const [loginName, setLoginName] = useState(initialLogin);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const submitPassword = event => {
    event.preventDefault();
    const account = store.get('account', {});
    if (login !== account.login || password !== account.password) {
      setError('Неверный логин или пароль.');
      return;
    }
    setError('');
    setStep('totp');
  };

  const submitCode = event => {
    event.preventDefault();
    session.start();
    onAuthed();
  };

  return (
    <AuthLayout>
      {step === 'password' ? (
        <section className={a['auth-card']}>
          <span className={a['auth-card__step']}><i className="bi bi-key" aria-hidden="true" />Вход</span>
          <h1 className={a['auth-card__title']}>Вход в админку</h1>
          <p className={a['auth-card__sub']}>Введите логин и пароль. Затем — одноразовый код из приложения.</p>
          {error && <Notice className={a.cardNotice}>{error}</Notice>}
          <form className={cx(a.authForm, error && a.formAfterNotice)} onSubmit={submitPassword}>
            <Field label="Логин" htmlFor="login">
              <div className="field__control">
                <input className="input" id="login" name="login" type="text" autoComplete="username" required autoFocus
                  value={loginName} onChange={event => setLoginName(event.target.value)} />
              </div>
            </Field>
            <Field label="Пароль" htmlFor="password">
              <div className="field__control">
                <input className={cx('input', 'has-icon')} id="password" name="password"
                  type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
                  value={password} onChange={event => setPassword(event.target.value)} />
                <button className={cx('input__icon', a.passwordToggle)} type="button"
                  aria-label="Показать пароль" aria-pressed={showPassword}
                  onClick={() => setShowPassword(show => !show)}>
                  <i className="bi bi-eye" aria-hidden="true" />
                </button>
              </div>
            </Field>
            <p className="field__hint">Демо-доступ: admin / admin1234.</p>
            <button className={cx('btn', 'btn--primary', 'btn--block', a.submitBlock)} type="submit">Войти</button>
          </form>
        </section>
      ) : (
        <section className={a['auth-card']}>
          <span className={a['auth-card__step']}><i className="bi bi-shield-lock" aria-hidden="true" />Шаг 2 из 2</span>
          <h1 className={a['auth-card__title']}>Введите код из приложения</h1>
          <p className={a['auth-card__sub']}>Откройте приложение аутентификации и введите текущий код.</p>
          <form className={a.authForm} onSubmit={submitCode}>
            <Field label="Одноразовый код" htmlFor="code">
              <div className="field__control">
                <input className={cx('input', 'input--code')} id="code" name="code" type="text"
                  inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus />
              </div>
            </Field>
            <button className={cx('btn', 'btn--primary', 'btn--block', a.submitBlock)} type="submit">Войти</button>
            <button className="linkbtn" type="button" onClick={() => setStep('password')}>← Назад</button>
          </form>
        </section>
      )}
      <p className={a['auth-foot']}>Нет аккаунта? Регистрация доступна только при первом запуске админки.</p>
    </AuthLayout>
  );
}
