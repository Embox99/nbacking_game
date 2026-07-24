// Shared validation rules for auth forms. Mirrors the server-side checks.

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const PASSWORD_MIN = 6;

// Pragmatic email shape check — the server remains the source of truth.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUsername(username: string): string | null {
    const value = username.trim();
    if (value.length < USERNAME_MIN) return `Username must be at least ${USERNAME_MIN} characters`;
    if (value.length > USERNAME_MAX) return `Username must be at most ${USERNAME_MAX} characters`;
    return null;
}

export function validateEmail(email: string): string | null {
    if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address';
    return null;
}

export function validatePassword(password: string): string | null {
    if (password.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters`;
    return null;
}

// Returns the first validation error, or null when everything is valid.
export function validateRegister(username: string, email: string, password: string): string | null {
    return (
        validateUsername(username) ??
        validateEmail(email) ??
        validatePassword(password)
    );
}
