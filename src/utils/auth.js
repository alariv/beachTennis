const GUEST_KEY = 'rannatennis-turniir-guest';

// Comma/space separated list in VITE_ALLOWED_EMAILS. Mirrors the list in firestore.rules,
// but only decides which buttons are shown. Firestore rules do the real enforcement.
export function parseAllowedEmails(value) {
  return (value || '')
    .split(/[\s,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isEditor(user, allowedEmails) {
  return Boolean(
    user?.verified && user.email && allowedEmails.includes(user.email.toLowerCase()),
  );
}

export const loadGuest = () => {
  try {
    return localStorage.getItem(GUEST_KEY) === '1';
  } catch {
    return false;
  }
};

export const saveGuest = (value) => {
  try {
    if (value) localStorage.setItem(GUEST_KEY, '1');
    else localStorage.removeItem(GUEST_KEY);
  } catch {
    // ignore
  }
};
