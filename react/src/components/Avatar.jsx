import { cx } from '../lib/cx.js';

export default function Avatar({ sm = false, children }) {
  return <span className={cx('avatar', sm && 'avatar--sm')} aria-hidden="true">{children}</span>;
}
