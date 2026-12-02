import { useState, type FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import './login.css';

type LoginPageProps = {
  onSignIn?: () => void | Promise<void>;
};

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting || !event.currentTarget.reportValidity()) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSignIn?.();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Đăng nhập demo thất bại. Vui lòng thử lại.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <div className="login-heading">
          <span className="login-brand" aria-hidden="true">
            <Icon name="drone" size={30} />
          </span>
          <h1>Drone Monitoring Platform</h1>
        </div>

        <form
          className="login-card"
          aria-label="Sign in"
          aria-busy={submitting}
          onSubmit={submit}
        >
          <div className="field-label">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              name="username"
              className="text-field"
              type="text"
              autoComplete="username"
              placeholder="Enter your username"
              required
              disabled={submitting}
            />
          </div>

          <div className="field-label">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              className="text-field"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              disabled={submitting}
            />
          </div>

          {error && <p role="alert">{error}</p>}

          <button
            type="submit"
            className="button login-submit"
            disabled={submitting}
          >
            {submitting ? 'Starting demo…' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}