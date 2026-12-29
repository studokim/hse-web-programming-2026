// Склейка классов: пропускает пустые значения (false, undefined, '').

export const cx = (...parts) => parts.filter(Boolean).join(' ');
