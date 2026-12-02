import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { DEMO_SESSION_KEY } from '../../app/demo-session';
import { mockApiFetch } from '../../test/api-fixtures';

function signIn() {
  fireEvent.change(screen.getByLabelText('Username'), {
    target: { value: 'operator' },
  });

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'demo-password' },
  });

  fireEvent.submit(screen.getByRole('form', { name: 'Sign in' }));
}

function mockSuccessfulLogin() {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input, options) => {
      if (
        String(input) === '/api/demo/reset' &&
        options?.method === 'POST'
      ) {
        return new Response(
          JSON.stringify({
            data: {
              reset: true,
            },
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );
      }

      return mockApiFetch(input);
    });
}

describe('demo login flow', () => {
  it('resets the demo before signing in and does not send or store credentials', async () => {
    const fetchSpy = mockSuccessfulLogin();

    window.history.replaceState(null, '', '/missions');
    render(<App />);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    expect(screen.getByLabelText('Username')).not.toHaveAttribute(
      'readonly',
    );

    fireEvent.submit(screen.getByRole('form', { name: 'Sign in' }));

    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    signIn();

    await waitFor(() => {
      expect(window.location.pathname).toBe('/drones');
    });

    expect(
      await screen.findByRole('heading', { name: /^Drones$/ }),
    ).toBeVisible();

    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBe('active');
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();

    expect(JSON.stringify(localStorage)).not.toContain('demo-password');
    expect(JSON.stringify(sessionStorage)).not.toContain('demo-password');

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/demo/reset',
      expect.objectContaining({
        method: 'POST',
      }),
    );

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/drones?page=1&pageSize=100',
        expect.any(Object),
      );
    });

    const resetCallIndex = fetchSpy.mock.calls.findIndex(
      ([input]) => String(input) === '/api/demo/reset',
    );

    const dronesCallIndex = fetchSpy.mock.calls.findIndex(
      ([input]) => String(input).startsWith('/api/drones'),
    );

    expect(resetCallIndex).toBeGreaterThanOrEqual(0);
    expect(dronesCallIndex).toBeGreaterThan(resetCallIndex);

    const resetOptions = fetchSpy.mock.calls[resetCallIndex]?.[1];

    expect(resetOptions?.body).toBeUndefined();
    expect(JSON.stringify(fetchSpy.mock.calls)).not.toContain(
      'demo-password',
    );
  });

  it('restores the session after remount and clears it on logout, including history navigation', async () => {
    mockSuccessfulLogin();

    const first = render(<App />);
    signIn();

    await screen.findByRole('navigation');
    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBe('active');

    first.unmount();

    const second = render(<App />);
    expect(screen.getByRole('navigation')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(window.location.pathname).toBe('/login');
    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();

    window.history.replaceState(null, '', '/missions');
    fireEvent.popState(window);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    second.unmount();

    render(<App />);

    expect(
      screen.getByRole('form', { name: 'Sign in' }),
    ).toBeVisible();
  });

  it('stays on Login and shows an error when the demo reset fails', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'INTERNAL_ERROR',
              message: 'Internal server error',
            },
          }),
          {
            status: 500,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      );

    window.history.replaceState(null, '', '/login');
    render(<App />);

    signIn();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không thể reset dữ liệu demo. Vui lòng thử lại.',
    );

    expect(window.location.pathname).toBe('/login');
    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Sign In' }),
    ).toBeEnabled();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('does not reuse a legacy session saved in localStorage', () => {
    localStorage.setItem(DEMO_SESSION_KEY, 'active');

    window.history.replaceState(null, '', '/drones');
    render(<App />);

    expect(
      screen.getByRole('form', { name: 'Sign in' }),
    ).toBeVisible();

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(sessionStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
  });
});