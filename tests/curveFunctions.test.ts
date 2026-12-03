import { describe, expect, it } from 'vitest';
import { gaussian, logistic, normalizedLogistic, shoulderDrop } from '../src/engine/body/curveFunctions';

describe('exponential curve helpers', () => {
  it('peaks at the center of a Gaussian curve', () => {
    expect(gaussian(0, 2, 0, 1)).toBeCloseTo(2);
    expect(gaussian(1, 2, 0, 1)).toBeLessThan(2);
  });

  it('keeps logistic values between zero and one', () => {
    expect(logistic(-100)).toBeGreaterThanOrEqual(0);
    expect(logistic(100)).toBeLessThanOrEqual(1);
  });

  it('normalizes the transition endpoints', () => {
    expect(normalizedLogistic(0)).toBeCloseTo(0);
    expect(normalizedLogistic(1)).toBeCloseTo(1);
  });

  it('creates a descending shoulder curve', () => {
    expect(shoulderDrop(1, 14)).toBeGreaterThan(shoulderDrop(0, 14));
  });
});
