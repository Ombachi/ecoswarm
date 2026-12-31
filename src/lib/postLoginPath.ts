/**
 * Where a visitor was heading before they were asked to sign in or sign up.
 * Kept in localStorage so it survives the email-confirmation tab and a Google sign-in round trip.
 */
const KEY = 'ecoswarm_redirect_after_login';
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

const isAppPath = (path: unknown): path is string =>
  typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');

export function rememberPostLoginPath(path: string): void {
  if (!isAppPath(path)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

export function peekPostLoginPath(): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (isAppPath(saved?.path) && Date.now() - Number(saved.at) < MAX_AGE_MS) return saved.path;
      localStorage.removeItem(KEY);
    }
  } catch {
    /* storage unavailable or unreadable */
  }
  return null;
}

/** Where to send someone who has just signed in: the page they were heading to, else their home. */
export function postLoginDestination(fallback = '/dashboard'): string {
  const path = peekPostLoginPath();
  if (!path) return fallback;
  const page = path.split(/[?#]/)[0];
  // Never bounce back to a page that itself redirects signed-in people.
  return ['/', '/login', '/signup', '/welcome'].includes(page) ? fallback : path;
}

export function clearPostLoginPath(): void {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}
