// Поле формы: метка + контрол + необязательная подсказка.

export default function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  );
}
