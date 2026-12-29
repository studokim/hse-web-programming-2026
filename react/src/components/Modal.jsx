import { useEffect } from 'react';
import m from '../styles/Modal.module.css';

// Модальное окно вместо нативного <dialog>: скрим, закрытие по Esc и клику в фон.
export default function Modal({ title, onClose, actions, children }) {
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={m.scrim} onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={m.dialog} role="dialog" aria-modal="true" aria-label={title}>
        <h2 className={m['dialog__title']}>{title}</h2>
        {children}
        {actions && <div className={m['dialog__actions']}>{actions}</div>}
      </section>
    </div>
  );
}
