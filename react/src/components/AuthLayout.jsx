import { cx } from '../lib/cx.js';
import s from '../styles/AuthLayout.module.css';

// Общий каркас экранов входа и регистрации: тёмный рельс + колонка карточек.
export default function AuthLayout({ children }) {
  return (
    <div className={s.auth}>
      <aside className={s.auth__rail}>
        <div className={s.auth__brand}>
          <span className={cx('brand__logo', s.brandLogoRail)} aria-hidden="true" />
          <span className={s['auth__brand-name']}>fropti</span>
          <span className={s['auth__brand-tag']}>админка</span>
        </div>
        <div className={s.auth__pitch}>
          <p className={s.auth__lead}>Никаких личных данных: только username, статусы и история.</p>
        </div>
        <ul className={s.auth__facts}>
          <li className={s.auth__fact}>
            <i className="bi bi-clock-history" aria-hidden="true" />
            <span><b>Сессия — 7 дней.</b> Возвращаться к работе можно без ввода пароля.</span>
          </li>
          <li className={s.auth__fact}>
            <i className="bi bi-shield-lock" aria-hidden="true" />
            <span><b>Один администратор.</b> Восстановление доступа — только через БД.</span>
          </li>
        </ul>
      </aside>
      <main className={s.auth__main}>
        <div className={s.auth__stack}>{children}</div>
      </main>
    </div>
  );
}
