import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import Notice from '../components/Notice.jsx';
import Field from '../components/Field.jsx';
import { registerAccount, confirmRegistrationTotp, describeError } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import a from '../styles/AuthLayout.module.css';

// Регистрация: шаг 1 — пароль, шаг 2 — подключение TOTP (QR + секрет).
// Пароль и QR-секрет приходят с сервера: POST /auth/registration/account.
export default function RegisterScreen({ onAuthed }) {
  const [step, setStep] = useState('password');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [setup, setSetup] = useState(null); // { login, otpauth_uri, secret, qr_png_base64? }

  const submitPassword = async event => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      setSetup(await registerAccount(password));
      setStep('totp');
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const submitCode = async event => {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get('code');
    setSubmitting(true);
    setError('');
    try {
      const sessionData = await confirmRegistrationTotp(code);
      onAuthed(sessionData.login);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSubmitting(false);
    }
  };

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(setup.secret.replaceAll(' ', ''));
      setCopied(true);
    } catch {
      setError('Не удалось скопировать секрет. Скопируйте его вручную.');
    }
  }

  return (
    <AuthLayout>
      {step === 'password' ? (
        <section className={a['auth-card']}>
          <span className={a['auth-card__step']}><i className="bi bi-key" aria-hidden="true" />Шаг 1 из 2</span>
          <h1 className={a['auth-card__title']}>Регистрация администратора</h1>
          <p className={a['auth-card__sub']}>Аккаунт создаётся один раз при первом запуске админки.</p>
          {error && <Notice className={a.cardNotice}>{error}</Notice>}
          <form className={a.authForm} onSubmit={submitPassword}>
            <Field label="Логин" htmlFor="login">
              <div className="field__control">
                <input className="input" id="login" name="login" type="text" value="admin" readOnly
                  autoComplete="username" required autoFocus />
              </div>
            </Field>
            <Field label="Пароль" htmlFor="password" hint="12–64 печатных символа ASCII.">
              <div className="field__control">
                <input className={cx('input', 'has-icon')} id="password" name="password"
                  type={showPassword ? 'text' : 'password'} autoComplete="new-password" required
                  minLength={12} maxLength={64} pattern={'[\\x20-\\x7E]{12,64}'}
                  title="12–64 печатных символа ASCII"
                  value={password} onChange={event => setPassword(event.target.value)} />
                <button className={cx('input__icon', a.passwordToggle)} type="button"
                  aria-label="Показать пароль" aria-pressed={showPassword}
                  onClick={() => setShowPassword(show => !show)}>
                  <i className="bi bi-eye" aria-hidden="true" />
                </button>
              </div>
            </Field>
            <button className={cx('btn', 'btn--primary', 'btn--block', a.submitBlock)} type="submit" disabled={submitting}>
              {submitting ? 'Создаём…' : 'Создать аккаунт'}
            </button>
          </form>
        </section>
      ) : (
        <section className={cx(a['auth-card'], a['auth-card--wide'])}>
          <span className={a['auth-card__step']}><i className="bi bi-shield-lock" aria-hidden="true" />Шаг 2 из 2</span>
          <h1 className={a['auth-card__title']}>Подключите двухфакторную аутентификацию</h1>
          <p className={a['auth-card__sub']}>Отсканируйте QR-код или добавьте секрет вручную.</p>
          {error && <Notice className={a.cardNotice}>{error}</Notice>}
          <div className={a['totp-setup']}>
            <figure className={a['qr-tile']}>
              {setup.qr_png_base64 &&
                <img className={a.qr} src={'data:image/png;base64,' + setup.qr_png_base64} alt="QR-код настройки TOTP" />}
              <figcaption className={a['qr-caption']}>fropti : {setup.login || 'admin'}</figcaption>
            </figure>
            <div className={a['totp-steps']}>
              <p>Секрет для ручного добавления (по времени, TOTP):</p>
              <div className={a.secret}>
                <code className={a['secret__value']}>{setup.secret}</code>
                <button className={a['secret__copy']} type="button" onClick={copySecret}>
                  {copied ? 'Скопировано' : 'Копировать'}
                </button>
              </div>
            </div>
          </div>
          <form className={a.authForm} onSubmit={submitCode}>
            <Field label="Одноразовый код" htmlFor="code">
              <div className="field__control">
                <input className={cx('input', 'input--code')} id="code" name="code" type="text"
                  inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus />
              </div>
            </Field>
            <button className={cx('btn', 'btn--primary', 'btn--block', a.submitBlock)} type="submit" disabled={submitting}>
              {submitting ? 'Проверяем…' : 'Подтвердить настройку'}
            </button>
          </form>
        </section>
      )}
      <p className={a['auth-foot']}>Экран доступен только до создания первого администратора. Потом он перенаправляет на вход.</p>
    </AuthLayout>
  );
}
