import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { supabase } from '../lib/supabase.js';

export default function AuthScreen({ authError = '' }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isSignUp = mode === 'signup';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);

    try {
      const result = isSignUp
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (result.error) throw result.error;
      if (isSignUp && !result.data.session) {
        setNotice('Проверьте почту и подтвердите адрес, чтобы войти в приложение.');
      }
    } catch (requestError) {
      setError(requestError.message || 'Не удалось выполнить запрос. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-brand">
        <span className="brand__dot" aria-hidden="true" />
        <div className="brand__text">
          <h1>Трекер расходов</h1>
          <p className="brand__tagline">Личный бюджет на месяц</p>
        </div>
      </div>

      <Card className="card auth-card" role="region" aria-labelledby="auth-title">
        <div className="auth-card__intro">
          <h2 id="auth-title">{isSignUp ? 'Создать аккаунт' : 'Вход'}</h2>
          <p>
            {isSignUp ? 'Зарегистрируйтесь, чтобы вести свой бюджет.' : 'Войдите, чтобы продолжить.'}
          </p>
        </div>

        {(error || authError) && (
          <Alert className="banner banner--error" role="alert">
            <AlertDescription>{error || authError}</AlertDescription>
          </Alert>
        )}
        {notice && (
          <Alert className="banner banner--warn" role="status">
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>

          <label className="field">
            <span className="field__label">Пароль</span>
            <input
              className="input"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              minLength={isSignUp ? 6 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Не менее 6 символов"
            />
          </label>

          <button type="submit" className="button auth-form__submit" disabled={busy}>
            {busy ? 'Подождите…' : isSignUp ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? 'Уже есть аккаунт?' : 'Впервые здесь?'}{' '}
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setMode(isSignUp ? 'signin' : 'signup');
              setError('');
              setNotice('');
            }}
          >
            {isSignUp ? 'Войти' : 'Создать аккаунт'}
          </button>
        </p>
      </Card>
    </main>
  );
}
