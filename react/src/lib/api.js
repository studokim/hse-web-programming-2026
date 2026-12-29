// Клиент Fropti Admin API. Все запросы идут на 'api/v1' относительно страницы:
// в dev — это прокси bun-сервера на https://fropti.org/admin/api/v1 (см. dev.ts),
// в проде страница живёт на /admin/, и Caddy снимает префикс /admin.
// Сессия — HttpOnly-cookie, поэтому токены нигде не хранятся.

const API_BASE = 'api/v1';

export class ApiError extends Error {
  constructor(code, message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      data?.error?.code ?? `http_${response.status}`,
      data?.error?.message ?? 'Ошибка запроса',
      response.status,
      data?.error?.details,
    );
  }
  return data;
}

// --- Auth -----------------------------------------------------------------

// Доступен ли экран регистрации (первый запуск админки).
export const getRegistrationStatus = () => request('/auth/registration/status');

// Текущий администратор; 401 unauthorized — сессии нет.
export const getSession = () => request('/auth/session');

// Выйти; идемпотентно, всегда 204.
export const logout = () => request('/auth/session', { method: 'DELETE' });

// Вход, шаг 1: ставит препаут-cookie.
export const login = (loginName, password) =>
  request('/auth/login', { method: 'POST', body: { login: loginName, password } });

// Вход, шаг 2: гасит препаут-cookie, ставит сессионную.
export const loginTotp = code =>
  request('/auth/login/totp', { method: 'POST', body: { code } });

// Бутстрап, шаг 1: возвращает TotpSetup { login, otpauth_uri, secret, qr_png_base64? }.
export const registerAccount = password =>
  request('/auth/registration/account', { method: 'POST', body: { password } });

// Бутстрап, шаг 2: подтверждение кода, ставит сессионную cookie.
export const confirmRegistrationTotp = code =>
  request('/auth/registration/totp', { method: 'POST', body: { code } });

// Спецификация OpenAPI как текст (yaml), доступна после входа.
export async function fetchOpenapi() {
  const response = await fetch(`${API_BASE}/openapi.yaml`, { credentials: 'same-origin' });
  if (!response.ok) {
    throw new ApiError(`http_${response.status}`, 'Спецификация недоступна', response.status);
  }
  return response.text();
}

// --- Users ----------------------------------------------------------------

// Список пользователей; курсорная пагинация собирается в один массив.
export async function listUsers({ actionRequired = false } = {}) {
  const items = [];
  let counts = { action_required: 0, total: 0 };
  let cursor;
  do {
    const params = new URLSearchParams({ limit: '100' });
    if (actionRequired) params.set('action_required', 'true');
    if (cursor) params.set('cursor', cursor);
    const page = await request(`/users?${params.toString()}`);
    items.push(...page.items);
    counts = page.counts ?? counts;
    cursor = page.next_cursor;
  } while (cursor && items.length < 1000);
  return { items, counts };
}

// Карточка пользователя: UserCore + invoices (вся история), status_history, tickets.
export const getUser = ownerId => request(`/users/${encodeURIComponent(ownerId)}`);

// Выставить/обновить счета: { calendar_month, three_months, year } → InvoicesPutResponse.
export const replaceInvoices = (ownerId, urls) =>
  request(`/users/${encodeURIComponent(ownerId)}/invoices`, { method: 'PUT', body: urls });

// Подтвердить оплату по открытому счёту пользователя.
export const confirmPayment = (ownerId, invoiceId) =>
  request(`/users/${encodeURIComponent(ownerId)}/confirm-payment`, { method: 'POST', body: { invoice_id: invoiceId } });

// Откатить премиум.
export const revokePremium = ownerId =>
  request(`/users/${encodeURIComponent(ownerId)}/revoke-premium`, { method: 'POST' });

// Оплата не поступила: вернуть «Счета выставлены».
export const paymentNotReceived = ownerId =>
  request(`/users/${encodeURIComponent(ownerId)}/payment-not-received`, { method: 'POST' });

// --- Сообщения об ошибках ---------------------------------------------------

const MESSAGES = {
  invalid_request: 'Запрос не принят: проверьте введённые данные.',
  invalid_credentials: 'Неверный логин или пароль.',
  invalid_totp: 'Неверный одноразовый код.',
  preauth_required: 'Время на ввод кода истекло. Войдите заново.',
  unauthorized: 'Сессия истекла. Войдите заново.',
  admin_totp_not_confirmed: 'Завершите настройку двухфакторной аутентификации.',
  not_found: 'Объект не найден.',
  account_already_exists: 'Администратор уже создан. Войдите с паролем.',
  registration_not_pending: 'Регистрация не начата — обновите страницу.',
  invoice_not_found: 'Счёт не найден.',
  invoice_not_presented: 'Счёт не был предъявлен пользователю.',
  invoice_not_open: 'Счёт уже оплачен или перевыставлен.',
  premium_not_active: 'Премиум не активен.',
  no_presented_invoices: 'Нет предъявленных счетов.',
  invoice_url_invalid: 'Ссылка не соответствует шаблону ЮКассы.',
  internal_error: 'Ошибка на сервере. Попробуйте ещё раз.',
};

export function describeError(error) {
  if (!(error instanceof ApiError)) return 'Нет связи с сервером. Проверьте, что бэкенд запущен.';
  if (error.code === 'rate_limited') {
    const seconds = error.details?.retry_after_seconds;
    return seconds ? `Слишком много попыток. Повторите через ${seconds} с.` : 'Слишком много попыток. Повторите позже.';
  }
  return MESSAGES[error.code] || error.message || 'Неизвестная ошибка.';
}
