// tests/math.test.js
import { describe, it, expect } from 'vitest';
import { add, subtract, multiply } from '../src/math.js';

describe('add', () => {
  it('1 + 2 は 3', () => {
    expect(add(1, 2)).toBe(3);
  });

  it('マイナスの数も足せる', () => {
    expect(add(-1, 1)).toBe(0);
  });
});

describe('subtract', () => {
  it('5 - 3 は 2', () => {
    expect(subtract(5, 3)).toBe(2);
  });
});

describe('multiply', () => {
  it('2 * 3 は 6', () => {
    expect(multiply(2, 3)).toBe(6);
  });
});