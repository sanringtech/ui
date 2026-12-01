import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertInside, safeJoin, UnsafePathError } from './path-safety.js';

describe('safeJoin / assertInside', () => {
  const base = join('/', 'project', 'src', 'ui');

  it('allows paths inside the base, including the base itself', () => {
    expect(safeJoin(base, 'button', 'index.ts')).toBe(join(base, 'button', 'index.ts'));
    expect(safeJoin(base, 'button/sub/x.ts')).toBe(join(base, 'button', 'sub', 'x.ts'));
    expect(safeJoin(base, '..foo')).toBe(join(base, '..foo'));
    expect(assertInside(base, base)).toBe(base);
  });

  it.each([['..'], ['../x.ts'], ['button/../../x.ts'], ['/etc/passwd']])('rejects %j', (segment) => {
    // `join` treats a leading `/` as relative, so check assertInside directly for absolutes.
    if (segment.startsWith('/')) {
      expect(() => assertInside(base, segment)).toThrow(UnsafePathError);
    } else {
      expect(() => safeJoin(base, segment)).toThrow(UnsafePathError);
    }
  });

  it('rejects a sibling directory that shares the base as a string prefix', () => {
    expect(() => assertInside(base, `${base}-evil/x.ts`)).toThrow(UnsafePathError);
  });

  it('rejects NUL bytes', () => {
    expect(() => safeJoin(base, 'a\0b')).toThrow(UnsafePathError);
  });
});
