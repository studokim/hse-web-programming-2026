import { useCallback, useEffect, useState } from 'react';
import { getRegistrationStatus, getSession, listUsers, logout } from './lib/api.js';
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

const EMPTY_USERS = { items: [], counts: { action_required: 0, total: 0 }, loading: true, error: '' };

// Разбор location.hash: '#/users?filter=action' → { path: 'users', params }
function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  return { path: path || 'users', params: new URLSearchParams(query) };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  // checking → проверяем сессию на сервере; guest → вход/регистрация; authed → рабочие экраны.
  const [phase, setPhase] = useState('checking');
  const [loginName, setLoginName] = useState('');
  const [registerAvailable, setRegisterAvailable] = useState(false);
  const [users, setUsers] = useState(EMPTY_USERS);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    addEventListener('hashchange', onHashChange);
    return () => removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = TITLES[route.path] || 'fropti · админка';
  }, [route.path]);

  const enterGuestMode = useCallback(() => {
    setUsers(EMPTY_USERS);
    setPhase('guest');
    getRegistrationStatus()
      .then(status => setRegisterAvailable(Boolean(status.registration_available)))
      .catch(() => setRegisterAvailable(false));
  }, []);

  // При старте спрашиваем сервер, жива ли сессия (HttpOnly-cookie не видна из JS).
  useEffect(() => {
    getSession()
      .then(sessionData => {
        setLoginName(sessionData.login);
        setPhase('authed');
      })
      .catch(enterGuestMode);
  }, [enterGuestMode]);

  const loadUsers = useCallback(() => {
    setUsers(prev => ({ ...prev, loading: true, error: '' }));
    listUsers()
      .then(({ items, counts }) => setUsers({ items, counts, loading: false, error: '' }))
      .catch(error => {
        if (error.code === 'unauthorized') {
          enterGuestMode();
        } else {
          setUsers(prev => ({ ...prev, loading: false, error: error.message }));
        }
      });
  }, [enterGuestMode]);

  useEffect(() => {
    if (phase === 'authed') loadUsers();
  }, [phase, loadUsers]);

  const navigate = hash => {
    if (location.hash === hash) setRoute(parseHash());
    else location.hash = hash;
  };
  const onAuthed = name => {
    setLoginName(name);
    setPhase('authed');
    navigate('#/users');
  };
  const onLogout = () => {
    logout().catch(() => {});
    navigate('#/login');
    enterGuestMode();
  };

  let content;
  if (phase === 'checking') {
    content = null;
  } else if (phase === 'guest') {
    // Гард: без живой сессии защищённые маршруты показывают вход на месте.
    // Регистрация показывается только если сервер разрешает её (первый запуск).
    content = route.path === 'register' && registerAvailable
      ? <RegisterScreen onAuthed={onAuthed} />
      : <LoginScreen onAuthed={onAuthed} loginName={loginName} />;
  } else {
    const chrome = (
      <AppBar login={loginName} actionCount={users.counts.action_required}
        onLogout={onLogout} />
    );
    if (route.path === 'invoices') {
      const owner = route.params.get('owner');
      content = (
        <>
          {chrome}
          <InvoicesScreen key={`invoices-${owner}`} params={route.params} navigate={navigate}
            onReload={loadUsers} onSessionExpired={enterGuestMode} />
        </>
      );
    } else {
      content = (
        <>
          {chrome}
          <UsersScreen params={route.params} users={users} onReload={loadUsers}
            onSessionExpired={enterGuestMode} />
        </>
      );
    }
  }

  return <div className="screen">{content}</div>;
}
