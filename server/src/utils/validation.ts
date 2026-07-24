// Server-side validation for auth input. Authoritative source of truth.

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const PASSWORD_MIN = 6;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(
    username: unknown,
    email: unknown,
    password: unknown
): string | null {
    if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
        return 'All fields are required';
    }
    const name = username.trim();
    if (name.length < USERNAME_MIN) return `Username must be at least ${USERNAME_MIN} characters`;
    if (name.length > USERNAME_MAX) return `Username must be at most ${USERNAME_MAX} characters`;
    if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address';
    if (password.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters`;
    return null;
}
