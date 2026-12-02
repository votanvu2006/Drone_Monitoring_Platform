export const DEMO_SESSION_KEY = 'drone-monitoring.demo-session';

export function hasDemoSession(): boolean {
  try {
    localStorage.removeItem(DEMO_SESSION_KEY);

    return sessionStorage.getItem(DEMO_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

export function saveDemoSession(active: boolean): void {
  try {
    localStorage.removeItem(DEMO_SESSION_KEY);

    if (active) {
      sessionStorage.setItem(DEMO_SESSION_KEY, 'active');
    } else {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
  } catch {
    // Phiên hiện tại vẫn hoạt động nếu browser storage không khả dụng.
  }
}