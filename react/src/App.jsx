import { useEffect, useState } from 'react';
import { store } from './lib/store.js';
import { session } from './lib/session.js';
import { DAY, actionableStatuses } from './lib/data.js';
import AppBar from './components/AppBar.jsx';
import LoginScreen from './screens/LoginScreen.jsx';
import RegisterScreen from './screens/RegisterScreen.jsx';
import UsersScreen from './screens/UsersScreen.jsx';
import InvoicesScreen from './screens/InvoicesScreen.jsx';

const TITLES = {
  login: 'fropti · вход',
  register: 'fropti · регистрация администратора',
  users: 'fropti · пользователи',
  invoices: 'fropti · выставление счетов',
};

// Разбор location.hash: '#/users?filter=action' → { path: 'users', params }
function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  return { path: path || 'users', params: new URLSearchParams(query) };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const [users, setUsers] = useState(() => store.get('users', []));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    addEventListener('hashchange', onHashChange);
    return () => removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = TITLES[route.path] || 'fropti · админка';
  }, [route.path]);

  const navigate = hash => {
    if (location.hash === hash) setRoute(parseHash());
    else location.hash = hash;
  };
  const onAuthed = () => navigate('#/users');
  const onLogout = () => {
    session.end();
    navigate('#/login');
  };

  // Мутации над пользователем: иммутабельно обновляем state и LocalStorage.
  const mutate = (owner, action) => {
    const now = new Date().toISOString();
    const next = users.map(user => {
      if (user.owner_id !== owner) return user;
      const premium = { ...user.premium_status };
      let open_invoices = user.open_invoices;
      if (action === 'confirm-payment') {
        Object.assign(premium, {
          status: 'premium_active',
          premium_from: now,
          premium_until: new Date(Date.now() + 30 * DAY).toISOString(),
          updated_at: now,
        });
        open_invoices = [];
      } else if (action === 'payment-not-received') {
        Object.assign(premium, { status: 'expired', updated_at: now });
        open_invoices = open_invoices.map(invoice => ({ ...invoice, clicked_at: null }));
      } else if (action === 'revoke-premium') {
        Object.assign(premium, { status: 'expired', premium_until: null, updated_at: now });
      }
      return { ...user, premium_status: premium, open_invoices };
    });
    store.set('users', next);
    setUsers(next);
  };

  const authed = session.get() !== null;

  let content;
  if (!authed) {
    // Гард: без живой сессии защищённые маршруты показывают логин на месте.
    content = route.path === 'register'
      ? <RegisterScreen onAuthed={onAuthed} />
      : <LoginScreen onAuthed={onAuthed} />;
  } else {
    const current = session.get();
    const actionCount = users.filter(user => actionableStatuses.includes(user.premium_status.status)).length;
    const chrome = <AppBar login={current.login} actionCount={actionCount} onLogout={onLogout} />;
    if (route.path === 'invoices') {
      const owner = route.params.get('owner');
      content = (
        <>
          {chrome}
          <InvoicesScreen key={`invoices-${owner}`} params={route.params} users={users} navigate={navigate} />
        </>
      );
    } else {
      content = <>{chrome}<UsersScreen params={route.params} users={users} mutate={mutate} /></>;
    }
  }

  return <div className="screen">{content}</div>;
}
