import { describe, expect, test } from '@jest/globals';

describe('Jest setup', () => {
  test('Jest can run a TypeScript test', () => {
    expect(2 + 2).toBe(4);
  });
});