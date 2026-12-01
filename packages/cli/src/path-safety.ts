import { isAbsolute, join, relative, resolve, sep } from 'node:path';

// Registry content (names, file lists) can come from third-party sources
// (`--registry <url>`, `github:owner/repo`), so every value that ends up in a
// filesystem path is treated as untrusted. `validateRegistry` rejects bad
// shapes up front; the helpers here are the defense-in-depth check applied at
// each read/write/delete site.

/** Registry item names double as directory names: lowercase kebab-case only. */
export const REGISTRY_ITEM_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function isSafeRegistryItemName(name: string): boolean {
  return REGISTRY_ITEM_NAME_PATTERN.test(name);
}

/**
 * A registry file entry must be a relative, forward-slash path that cannot
 * climb out of the directory it is joined onto.
 */
export function isSafeRegistryFilePath(file: string): boolean {
  if (file.length === 0) return false;
  if (file.includes('\0') || file.includes('\\')) return false;
  if (file.startsWith('/') || isAbsolute(file) || /^[a-zA-Z]:/.test(file)) return false;
  return !file.split('/').some((segment) => segment === '..');
}

export class UnsafePathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafePathError';
  }
}

/** Throws unless `target` resolves to `base` itself or somewhere beneath it. */
export function assertInside(base: string, target: string): string {
  const resolvedBase = resolve(base);
  const resolvedTarget = resolve(target);
  const rel = relative(resolvedBase, resolvedTarget);
  // `..foo` is a legitimate child name; only a leading `..` *segment* escapes.
  const escapes = rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel);
  if (!escapes) return resolvedTarget;
  throw new UnsafePathError(`Refusing to use path outside ${resolvedBase}: ${target}`);
}

/** `join(base, ...segments)`, guaranteed to stay inside `base`. */
export function safeJoin(base: string, ...segments: string[]): string {
  for (const segment of segments) {
    if (segment.includes('\0')) throw new UnsafePathError(`Refusing path containing NUL byte: ${JSON.stringify(segment)}`);
  }
  const target = join(base, ...segments);
  assertInside(base, target);
  return target;
}
