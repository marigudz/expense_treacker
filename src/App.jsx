import { useEffect, useMemo, useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import BudgetSummary from './components/BudgetSummary.jsx';
import CategoryStats from './components/CategoryStats.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import MonthSwitcher from './components/MonthSwitcher.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { useTracker } from './hooks/useTracker.js';
import { addMonths, currentMonthKey, todayISO } from './lib/date.js';
import { createId } from './lib/ids.js';
import { budgetStats, earliestMonth, expensesForMonth, totalKopecks } from './lib/selectors.js';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';

const WARNINGS = {
  corrupted:
    'Локальные настройки были повреждены и сброшены. Резервная копия сохранена в браузере.',
  unavailable:
    'Браузер не сохраняет локальные настройки. Траты при этом сохраняются в вашем аккаунте.',
};

function AuthLoading() {
  return (
    <main className="auth-page">
      <Card className="card auth-card">
        <p className="auth-loading" role="status">Проверяем сессию…</p>
      </Card>
    </main>
  );
}

function ConfigurationError() {
  return (
    <main className="auth-page">
      <Card className="card auth-card">
        <h2>Не настроено подключение</h2>
        <p className="auth-card__message">
          Добавьте URL проекта и publishable key Supabase в `.env.local`, затем перезапустите
          сервер разработки.
        </p>
      </Card>
    </main>
  );
}

function TrackerApp({ session, authError, onSignOut }) {
  const {
    state,
    bootWarning,
    loadStatus,
    loadError,
    retryLoad,
    saveError,
    settingsSaveError,
    saving,
    addExpense,
    updateExpense,
    deleteExpense,
    setLimit,
    addCategory,
  } = useTracker(session.user.id);

  const [viewMonth, setViewMonth] = useState(currentMonthKey);
  const today = todayISO();
  const currentMonth = currentMonthKey();

  const earliest = useMemo(
    () => earliestMonth(state.expenses, currentMonth),
    [state.expenses, currentMonth],
  );
  const minMonth = earliest < addMonths(currentMonth, -12) ? earliest : addMonths(currentMonth, -12);

  const monthExpenses = useMemo(
    () => expensesForMonth(state.expenses, viewMonth),
    [state.expenses, viewMonth],
  );
  const stats = useMemo(
    () =>
      budgetStats({
        limit: state.monthlyLimit,
        spent: totalKopecks(monthExpenses),
        monthKey: viewMonth,
        today,
      }),
    [state.monthlyLimit, monthExpenses, viewMonth, today],
  );

  const handleAddExpense = (input) =>
    addExpense({ ...input, id: createId('exp'), createdAt: Date.now() });

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__dot" aria-hidden="true" />
          <div className="brand__text">
            <h1>Трекер расходов</h1>
            <p className="brand__tagline">Личный бюджет на месяц</p>
          </div>
        </div>

        <div className="topbar__actions">
          <MonthSwitcher
            month={viewMonth}
            onPrev={() => setViewMonth((month) => addMonths(month, -1))}
            onNext={() => setViewMonth((month) => addMonths(month, 1))}
            prevDisabled={viewMonth <= minMonth}
            nextDisabled={viewMonth >= currentMonth}
          />
          <div className="account">
            <span className="account__email">{session.user.email}</span>
            <button type="button" className="link-button" onClick={onSignOut}>
              Выйти
            </button>
          </div>
        </div>
      </header>

      {authError && (
        <Alert className="banner banner--error" role="alert">
          <AlertDescription>{authError}</AlertDescription>
        </Alert>
      )}
      {bootWarning && (
        <Alert className="banner banner--warn" role="status">
          <AlertDescription>{WARNINGS[bootWarning]}</AlertDescription>
        </Alert>
      )}
      {settingsSaveError && (
        <Alert className="banner banner--error" role="alert">
          <AlertDescription>Не удалось сохранить лимит или категории в этом браузере.</AlertDescription>
        </Alert>
      )}
      {saveError && (
        <Alert className="banner banner--error" role="alert">
          <AlertDescription>Изменения не сохранены в Supabase: {saveError}</AlertDescription>
        </Alert>
      )}

      {loadStatus === 'loading' && (
        <Card className="card auth-card">
          <p className="auth-loading" role="status">Загружаем траты…</p>
        </Card>
      )}
      {loadStatus === 'error' && (
        <Alert className="banner banner--error load-error" role="alert">
          <AlertDescription>
            Не удалось загрузить траты из Supabase: {loadError}
          </AlertDescription>
          <button type="button" className="button button--ghost button--small" onClick={retryLoad}>
            Повторить
          </button>
        </Alert>
      )}

      {loadStatus === 'ready' && (
        <div className="dashboard">
          <div className="dashboard__left">
            <BudgetSummary stats={stats} limit={state.monthlyLimit} onSetLimit={setLimit} />

            <ExpenseForm
              categories={state.categories}
              today={today}
              onSubmit={handleAddExpense}
              onAddCategory={addCategory}
              saving={saving}
            />
          </div>

          <aside className="dashboard__right">
            <ExpenseList
              expenses={monthExpenses}
              categories={state.categories}
              today={today}
              onUpdate={updateExpense}
              onDelete={deleteExpense}
              saving={saving}
            />
            <CategoryStats expenses={monthExpenses} categories={state.categories} />
          </aside>
        </div>
      )}

      <footer className="app__footer">
        Траты хранятся в аккаунте Supabase; лимит и категории — в этом браузере.
      </footer>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authStatus, setAuthStatus] = useState('loading');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    let receivedAuthEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      receivedAuthEvent = true;
      if (!active) return;
      setSession(nextSession);
      setAuthStatus('ready');
      setAuthError('');
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(error.message);
        } else if (!receivedAuthEvent) {
          setSession(data.session);
        }
        setAuthStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(error.message || 'Не удалось проверить сессию.');
        setAuthStatus('ready');
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setAuthError(error.message);
    } catch (error) {
      setAuthError(error.message || 'Не удалось выйти из аккаунта.');
    }
  };

  if (!isSupabaseConfigured) return <ConfigurationError />;
  if (authStatus === 'loading') return <AuthLoading />;
  if (!session) return <AuthScreen authError={authError} />;

  return (
    <TrackerApp
      key={session.user.id}
      session={session}
      authError={authError}
      onSignOut={handleSignOut}
    />
  );
}
