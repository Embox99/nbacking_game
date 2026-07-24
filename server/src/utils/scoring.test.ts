import { describe, it, expect } from 'vitest';
import { isMode, isCount, modalityScore, overallScore } from './scoring';

describe('isMode', () => {
  it('accepts the three valid modes', () => {
    expect(isMode('dual')).toBe(true);
    expect(isMode('triple')).toBe(true);
    expect(isMode('quad')).toBe(true);
  });
  it('rejects anything else', () => {
    expect(isMode('penta')).toBe(false);
    expect(isMode('')).toBe(false);
    expect(isMode(2)).toBe(false);
    expect(isMode(undefined)).toBe(false);
  });
});

describe('isCount', () => {
  it('accepts non-negative integers within bound', () => {
    expect(isCount(0, 30)).toBe(true);
    expect(isCount(30, 30)).toBe(true);
  });
  it('rejects out-of-range, negative, and non-integers', () => {
    expect(isCount(31, 30)).toBe(false);
    expect(isCount(-1, 30)).toBe(false);
    expect(isCount(1.5, 30)).toBe(false);
    expect(isCount('5', 30)).toBe(false);
    expect(isCount(NaN, 30)).toBe(false);
  });
});

describe('modalityScore', () => {
  it('computes hits over all responses', () => {
    expect(modalityScore(3, 1, 0)).toBe(75); // 3 / (3+1+0)
    expect(modalityScore(5, 0, 5)).toBe(50); // 5 / (5+0+5)
  });
  it('treats an empty modality as perfect abstention', () => {
    expect(modalityScore(0, 0, 0)).toBe(100);
  });
  it('is zero when only false alarms occur', () => {
    expect(modalityScore(0, 0, 4)).toBe(0);
  });
});

describe('overallScore', () => {
  it('averages two modalities for dual', () => {
    expect(overallScore('dual', 80, 60, 0, 0)).toBe(70);
  });
  it('averages three modalities for triple', () => {
    expect(overallScore('triple', 90, 60, 30, 0)).toBe(60);
  });
  it('averages four modalities for quad', () => {
    expect(overallScore('quad', 100, 80, 60, 40)).toBe(70);
  });
});
