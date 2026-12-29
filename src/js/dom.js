// DOM-хелперы, общие для всех экранов.

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function message(el, text = '') {
  el.textContent = text;
  el.hidden = !text;
}
