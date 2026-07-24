import { describe, it, expect } from 'vitest';
import { validateRegister } from './validation';

describe('validateRegister', () => {
  it('passes for valid input', () => {
    expect(validateRegister('alice', 'alice@example.com', 'secret1')).toBeNull();
  });

  it('rejects non-string fields', () => {
    expect(validateRegister(undefined, 'a@b.com', 'secret1')).toBe('All fields are required');
    expect(validateRegister('alice', 123, 'secret1')).toBe('All fields are required');
  });

  it('enforces username length', () => {
    expect(validateRegister('ab', 'a@b.com', 'secret1')).toMatch(/at least 3/);
    expect(validateRegister('x'.repeat(31), 'a@b.com', 'secret1')).toMatch(/at most 30/);
  });

  it('trims the username before measuring length', () => {
    expect(validateRegister('  ab  ', 'a@b.com', 'secret1')).toMatch(/at least 3/);
  });

  it('rejects malformed emails', () => {
    expect(validateRegister('alice', 'not-an-email', 'secret1')).toMatch(/valid email/);
    expect(validateRegister('alice', 'a@b', 'secret1')).toMatch(/valid email/);
    expect(validateRegister('alice', 'a b@c.com', 'secret1')).toMatch(/valid email/);
  });

  it('enforces password length', () => {
    expect(validateRegister('alice', 'a@b.com', '12345')).toMatch(/at least 6/);
  });
});
