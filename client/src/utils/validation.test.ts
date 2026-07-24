import { describe, it, expect } from 'vitest';
import {
    validateUsername,
    validateEmail,
    validatePassword,
    validateRegister,
} from './validation';

describe('validateUsername', () => {
    it('accepts a normal username', () => {
        expect(validateUsername('alice')).toBeNull();
    });
    it('rejects too short / too long', () => {
        expect(validateUsername('ab')).toMatch(/at least 3/);
        expect(validateUsername('x'.repeat(31))).toMatch(/at most 30/);
    });
    it('trims before measuring', () => {
        expect(validateUsername('  ab  ')).toMatch(/at least 3/);
    });
});

describe('validateEmail', () => {
    it('accepts a valid email', () => {
        expect(validateEmail('alice@example.com')).toBeNull();
    });
    it('rejects malformed emails', () => {
        expect(validateEmail('nope')).toMatch(/valid email/);
        expect(validateEmail('a@b')).toMatch(/valid email/);
    });
});

describe('validatePassword', () => {
    it('accepts 6+ characters', () => {
        expect(validatePassword('secret1')).toBeNull();
    });
    it('rejects short passwords', () => {
        expect(validatePassword('12345')).toMatch(/at least 6/);
    });
});

describe('validateRegister', () => {
    it('returns null when everything is valid', () => {
        expect(validateRegister('alice', 'alice@example.com', 'secret1')).toBeNull();
    });
    it('returns the first error encountered', () => {
        expect(validateRegister('ab', 'bad', '123')).toMatch(/at least 3/);
        expect(validateRegister('alice', 'bad', '123')).toMatch(/valid email/);
        expect(validateRegister('alice', 'a@b.com', '123')).toMatch(/at least 6/);
    });
});
