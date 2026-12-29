import { useState } from 'react';
import { cx } from '../lib/cx.js';
import s from '../styles/AppBar.module.css';
import Modal from './Modal.jsx';
import m from '../styles/Modal.module.css';

const API_YAML = `openapi: 3.1.0
info:
  title: fropti admin API
  version: 1.0.0
servers:
  - url: ./api/v1
security:
  - sessionCookie: []
paths:`;

export default function AppBar({ login, actionCount, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiOpen, setApiOpen] = useState(false);

  return (
    <header className={s.appbar}>
      <div className="brand">
        <span className="brand__logo" aria-hidden="true" />
        <span className="brand__name">fropti</span>
        <span className="brand__tag">админка</span>
      </div>
      <nav className={s.appnav} aria-label="Основная навигация">
        <a className={cx(s['appnav__link'], s['is-active'])} href="#/users" aria-current="page">
          <i className="bi bi-people" aria-hidden="true" />
          Пользователи
          <span className={s['appnav__count']}>{actionCount}</span>
        </a>
      </nav>
      <div className={s['appbar__spacer']} />
      <div className={s.usermenu}>
        <button className={s['appbar__user']} type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
          <span className={cx('avatar', 'avatar--sm', s.userAvatar)} aria-hidden="true">A</span>
          <span>{login}</span>
          <i className={cx('bi', 'bi-chevron-down', s['appbar__caret'], menuOpen && s.caretOpen)} aria-hidden="true" />
        </button>
        {menuOpen && (
          <div className={s['usermenu__dropdown']}>
            <button className={s['usermenu__item']} type="button" onClick={() => { setMenuOpen(false); setApiOpen(true); }}>
              <i className="bi bi-journal-text" aria-hidden="true" />
              API
            </button>
            <button className={cx(s['usermenu__item'], s['usermenu__item--logout'])} type="button" onClick={() => { setMenuOpen(false); onLogout(); }}>
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
              Выйти
            </button>
          </div>
        )}
      </div>
      {apiOpen && (
        <Modal title="API админки · OpenAPI" onClose={() => setApiOpen(false)}
          actions={<button className={cx('btn', 'btn--secondary', m.dialogAction)} type="button" onClick={() => setApiOpen(false)}>Закрыть</button>}>
          <pre className={m.pre}>{API_YAML}</pre>
        </Modal>
      )}
    </header>
  );
}
