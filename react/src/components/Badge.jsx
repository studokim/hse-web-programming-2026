// Статусный бейдж: цвет и иконка приходят из справочника statuses.

export default function Badge({ color, symbol, children }) {
  return (
    <span className={`badge badge--${color}`}>
      <i className={`bi bi-${symbol}`} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
