import { cx } from '../lib/cx.js';

// Уведомление; показывается только когда есть текст.
export default function Notice({ kind = 'error', icon, className, children }) {
  return (
    <p className={cx('notice', `notice--${kind}`, className)} role="alert">
      {icon && <i className={`bi bi-${icon}`} aria-hidden="true" />}
      <span>{children}</span>
    </p>
  );
}
