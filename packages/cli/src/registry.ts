import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pc from 'picocolors';
import { assertInside, isSafeRegistryFilePath, isSafeRegistryItemName } from './path-safety.js';

// ---------------------------------------------------------------------------
// Package manager detection
// ---------------------------------------------------------------------------

type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export function detectPackageManager(cwd = process.cwd()): PackageManager {
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(cwd, 'yarn.lock'))) return 'yarn';
  if (existsSync(join(cwd, 'bun.lockb'))) return 'bun';
  return 'npm';
}

export function installCommand(pm: PackageManager, packages: string[]): string {
  const { bin, args } = installCommandParts(pm, packages);
  return [bin, ...args].join(' ');
}

export function installCommandParts(
  pm: PackageManager,
  packages: string[],
): { bin: string; args: string[] } {
  switch (pm) {
    case 'pnpm':
      return { bin: 'pnpm', args: ['add', ...packages] };
    case 'yarn':
      return { bin: 'yarn', args: ['add', ...packages] };
    case 'bun':
      return { bin: 'bun', args: ['add', ...packages] };
    default:
      return { bin: 'npm', args: ['install', ...packages] };
  }
}

// ---------------------------------------------------------------------------
// Registry source resolution
//
// Priority (highest → lowest):
//   1. --registry <local-path>   e.g. --registry ./packages/cli/registry
//   2. --registry <https://...>  custom remote
//   3. Local files bundled in this npm package  (default, works offline)
//   4. Version-pinned GitHub fallback            (if local bundle missing)
// ---------------------------------------------------------------------------

const __dirname = dirname(fileURLToPath(import.meta.url));

// Local registry bundled alongside the compiled CLI (dist/ → ../registry/)
const LOCAL_REGISTRY_DIR = join(__dirname, '../registry');
const LOCAL_REGISTRY_JSON = join(LOCAL_REGISTRY_DIR, 'registry.json');

// Changesets tags releases as `<package-name>@<version>` (e.g. `@sanring/cli@0.2.0`),
// not `v<version>` — and the ref must be URL-encoded since it contains `/` and `@`.
function getRemoteRef(): string {
  try {
    const pkg = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf-8'));
    return `refs/tags/${encodeURIComponent(`${pkg.name}@${pkg.version}`)}`;
  } catch {
    return 'main';
  }
}

// Version-pinned remote URL — used only when the local bundle is absent
// (e.g. in monorepo dev before the package is built/published). Points at
// the repo-root `registry/` (source of truth), not `packages/cli/registry`,
// since the latter is gitignored and never exists in any git tag.
const REMOTE_BASE = `https://raw.githubusercontent.com/sanringtech/ui/${getRemoteRef()}/registry`;

function isUrl(s: string): boolean {
  return s.startsWith('http://') || s.startsWith('https://');
}

/** `github:owner/repo` or `github:owner/repo#ref` → raw registry.json URL. */
export function expandGithubRegistrySource(source: string): string | undefined {
  const match = /^github:([^/]+)\/([^#@]+)(?:[#@](.+))?$/.exec(source.trim());
  if (!match) return undefined;
  const [, owner, repo, ref = 'main'] = match;
  return `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/registry.json`;
}

function normalizeRegistrySource(source: string): string {
  return expandGithubRegistrySource(source) ?? source;
}

// Thrown instead of printing + `process.exit(1)` directly, so callers (CLI
// commands, the MCP server) decide how to surface the failure — a one-shot
// CLI command prints and exits, but the long-running MCP server must not be
// killed by a single failed registry fetch, and tests should be able to
// assert against a rejected promise instead of spying on `process.exit`.
export class RegistryFetchError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'RegistryFetchError';
  }
}

// ---------------------------------------------------------------------------
// Registry types
// ---------------------------------------------------------------------------

export interface RegistryShared {
  name: string;
  description: string;
  file: string;
  peerDependencies?: Record<string, string>;
}

export interface RegistryMigration {
  /** Users with installedVersion <= fromVersion need this migration. */
  fromVersion: string;
  breaking: boolean;
  /** Human-readable steps describing what to change in templates/code. */
  steps: string[];
}

export interface RegistryComponent {
  name: string;
  description: string;
  /** CLI version that first introduced this component. */
  since?: string;
  sharedDeps?: string[];
  componentDeps?: string[];
  peerDependencies?: Record<string, string>;
  files: string[];
  tags?: string[];
  /** Breaking-change migration guides, ordered oldest-first. */
  migrations?: RegistryMigration[];
}

export interface RegistryGroup {
  id: string;
  title: string;
  description?: string;
  components: string[];
}

export interface Registry {
  name: string;
  groups?: RegistryGroup[];
  shared: RegistryShared[];
  components: RegistryComponent[];
  /** Page-level templates. Same shape as components; files live under `blocks/`. */
  blocks?: RegistryComponent[];
}

export interface RegistryIndex {
  registry: Registry;
  componentsByName: Map<string, RegistryComponent>;
  blocksByName: Map<string, RegistryComponent>;
  sharedByName: Map<string, RegistryShared>;
  componentNames: string[];
  blockNames: string[];
  groups: RegistryGroup[];
}

export const BLOCK_NAME_PREFIX = 'block/';

export function parseBlockRef(name: string): { preferBlock: boolean; name: string } {
  if (name.startsWith(BLOCK_NAME_PREFIX)) {
    return { preferBlock: true, name: name.slice(BLOCK_NAME_PREFIX.length) };
  }
  return { preferBlock: false, name };
}

export function registryInstallables(registry: Registry): RegistryComponent[] {
  return registry.blocks?.length ? [...registry.components, ...registry.blocks] : registry.components;
}

export function findRegistryItem(registry: Registry, rawName: string): RegistryComponent | undefined {
  const { name, preferBlock } = parseBlockRef(rawName);
  const block = registry.blocks?.find((item) => item.name === name);
  if (preferBlock) return block;
  return registry.components.find((item) => item.name === name) ?? block;
}

export function isRegistryBlock(registry: Registry, item: RegistryComponent): boolean {
  return registry.blocks?.includes(item) ?? false;
}

export function registryItemRemotePath(file: string, name: string, index: RegistryIndex): string {
  return `${index.blocksByName.has(name) ? 'blocks' : 'components'}/${file}`;
}

export function createRegistryIndex(registry: Registry): RegistryIndex {
  const blocks = registry.blocks ?? [];
  const componentsByName = new Map(registry.components.map((component) => [component.name, component]));
  for (const block of blocks) componentsByName.set(block.name, block);
  return {
    registry,
    componentsByName,
    blocksByName: new Map(blocks.map((block) => [block.name, block])),
    sharedByName: new Map(registry.shared.map((shared) => [shared.name, shared])),
    componentNames: registry.components.map((component) => component.name),
    blockNames: blocks.map((block) => block.name),
    groups: createRegistryGroups(registry),
  };
}

export function createRegistryGroups(registry: Registry): RegistryGroup[] {
  if (registry.groups?.length) return registry.groups;
  return [
    {
      id: 'components',
      title: 'Components',
      components: registry.components.map((component) => component.name),
    },
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === 'string');
}

function validateOptionalStringArray(
  errors: string[],
  value: unknown,
  path: string,
): value is string[] | undefined {
  if (value === undefined) return true;
  if (isStringArray(value)) return true;
  errors.push(`${path} must be an array of strings`);
  return false;
}

function validateOptionalPeerDependencies(
  errors: string[],
  value: unknown,
  path: string,
): value is Record<string, string> | undefined {
  if (value === undefined) return true;
  if (isStringRecord(value)) return true;
  errors.push(`${path} must be an object whose values are strings`);
  return false;
}

function validateItemName(errors: string[], name: unknown, path: string): void {
  if (typeof name !== 'string') {
    errors.push(`${path}.name must be a string`);
  } else if (!isSafeRegistryItemName(name)) {
    errors.push(`${path}.name ${JSON.stringify(name)} must match [a-z0-9-] (lowercase kebab-case)`);
  }
}

// Registry file entries are joined onto the user's project directories, so a
// third-party registry must not be able to point them outside (absolute
// paths, `..` segments) or smuggle separators/NULs past that check.
function validateFilePath(errors: string[], file: string, path: string): void {
  if (!isSafeRegistryFilePath(file)) {
    errors.push(
      `${path} ${JSON.stringify(file)} must be a relative path without "..", backslashes or NUL bytes`,
    );
  }
}

function validateRegistryItem(errors: string[], item: unknown, path: string): void {
  if (!isRecord(item)) {
    errors.push(`${path} must be an object`);
    return;
  }
  validateItemName(errors, item.name, path);
  if (typeof item.description !== 'string') {
    errors.push(`${path}.description must be a string`);
  }
  if (!isStringArray(item.files)) {
    errors.push(`${path}.files must be an array of strings`);
  } else {
    item.files.forEach((file, index) => validateFilePath(errors, file, `${path}.files[${index}]`));
  }
  validateOptionalStringArray(errors, item.tags, `${path}.tags`);
  validateOptionalStringArray(errors, item.sharedDeps, `${path}.sharedDeps`);
  validateOptionalStringArray(errors, item.componentDeps, `${path}.componentDeps`);
  validateOptionalPeerDependencies(errors, item.peerDependencies, `${path}.peerDependencies`);
}

export function validateRegistry(value: unknown): Registry {
  const errors: string[] = [];

  if (!isRecord(value)) {
    throw new Error('registry must be an object');
  }

  if (typeof value.name !== 'string') errors.push('name must be a string');
  if (!Array.isArray(value.shared)) errors.push('shared must be an array');
  if (!Array.isArray(value.components)) errors.push('components must be an array');

  if (value.groups !== undefined) {
    if (!Array.isArray(value.groups)) {
      errors.push('groups must be an array');
    } else {
      value.groups.forEach((item, index) => {
        const path = `groups[${index}]`;
        if (!isRecord(item)) {
          errors.push(`${path} must be an object`);
          return;
        }
        if (typeof item.id !== 'string') errors.push(`${path}.id must be a string`);
        if (typeof item.title !== 'string') errors.push(`${path}.title must be a string`);
        if (item.description !== undefined && typeof item.description !== 'string') {
          errors.push(`${path}.description must be a string`);
        }
        if (!isStringArray(item.components)) {
          errors.push(`${path}.components must be an array of strings`);
        }
      });
    }
  }

  if (Array.isArray(value.shared)) {
    value.shared.forEach((item, index) => {
      const path = `shared[${index}]`;
      if (!isRecord(item)) {
        errors.push(`${path} must be an object`);
        return;
      }
      validateItemName(errors, item.name, path);
      if (typeof item.description !== 'string') {
        errors.push(`${path}.description must be a string`);
      }
      if (typeof item.file !== 'string') errors.push(`${path}.file must be a string`);
      else validateFilePath(errors, item.file, `${path}.file`);
      validateOptionalPeerDependencies(errors, item.peerDependencies, `${path}.peerDependencies`);
    });
  }

  if (Array.isArray(value.components)) {
    value.components.forEach((item, index) => {
      validateRegistryItem(errors, item, `components[${index}]`);
    });
  }

  if (value.blocks !== undefined) {
    if (!Array.isArray(value.blocks)) {
      errors.push('blocks must be an array');
    } else {
      value.blocks.forEach((item, index) => {
        validateRegistryItem(errors, item, `blocks[${index}]`);
      });
    }
  }

  if (Array.isArray(value.components) && Array.isArray(value.blocks)) {
    const componentNames = new Set(
      value.components
        .filter(isRecord)
        .map((item) => item.name)
        .filter((name): name is string => typeof name === 'string'),
    );
    value.blocks.forEach((item, index) => {
      if (isRecord(item) && typeof item.name === 'string' && componentNames.has(item.name)) {
        errors.push(`blocks[${index}].name "${item.name}" collides with a component`);
      }
    });
  }

  if (errors.length > 0) {
    throw new Error(errors.join('; '));
  }

  const registry: Registry = {
    name: value.name as string,
    shared: value.shared as RegistryShared[],
    components: value.components as RegistryComponent[],
  };
  if (value.groups !== undefined) registry.groups = value.groups as RegistryGroup[];
  if (value.blocks !== undefined) registry.blocks = value.blocks as RegistryComponent[];
  return registry;
}

// ---------------------------------------------------------------------------
// fetchRegistry
//   source = undefined            → local bundle → remote fallback
//   source = '/path/to/dir'       → read <dir>/registry.json from disk
//   source = 'https://...'        → HTTP fetch
//   source = 'github:owner/repo'  → raw.githubusercontent.com .../registry.json
// ---------------------------------------------------------------------------

export async function fetchRegistry(source?: string): Promise<Registry> {
  if (source) source = normalizeRegistrySource(source);

  // 1. Explicit local path
  if (source && !isUrl(source)) {
    const localJson = join(source, 'registry.json');
    try {
      return validateRegistry(JSON.parse(readFileSync(localJson, 'utf-8')));
    } catch (e) {
      throw new RegistryFetchError(`Cannot read registry at: ${localJson}`, { cause: e });
    }
  }

  // 2. Explicit URL
  if (source && isUrl(source)) {
    return fetchRegistryFromUrl(source);
  }

  // 3. Default: local bundle
  if (existsSync(LOCAL_REGISTRY_JSON)) {
    try {
      return validateRegistry(JSON.parse(readFileSync(LOCAL_REGISTRY_JSON, 'utf-8')));
    } catch (e) {
      console.warn(
        pc.yellow(
          `⚠ Local registry unreadable, falling back to network: ${e instanceof Error ? e.message : e}`,
        ),
      );
    }
  }

  // 4. Version-pinned remote fallback
  console.warn(pc.dim(`  Fetching registry from ${REMOTE_BASE}/registry.json`));
  return fetchRegistryFromUrl(`${REMOTE_BASE}/registry.json`);
}

async function fetchRegistryFromUrl(url: string): Promise<Registry> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return validateRegistry(await res.json());
  } catch (e) {
    throw new RegistryFetchError(`Cannot fetch registry: ${url}`, { cause: e });
  }
}

// ---------------------------------------------------------------------------
// fetchFile
//   source = undefined          → local bundle → remote fallback
//   source = '/path/to/dir'     → read from that dir
//   source = 'https://...'      → HTTP
// ---------------------------------------------------------------------------

export async function fetchFile(relativePath: string, source?: string): Promise<string> {
  if (source) source = normalizeRegistrySource(source);

  // Explicit local path
  if (source && !isUrl(source)) {
    return readFileSync(assertInside(source, join(source, relativePath)), 'utf-8');
  }

  // Explicit URL
  if (source && isUrl(source)) {
    return fetchFileFromUrl(relativePath, source);
  }

  // Default: local bundle
  const localPath = assertInside(LOCAL_REGISTRY_DIR, join(LOCAL_REGISTRY_DIR, relativePath));
  if (existsSync(localPath)) {
    return readFileSync(localPath, 'utf-8');
  }

  // Remote fallback
  return fetchFileFromUrl(relativePath, REMOTE_BASE);
}

async function fetchFileFromUrl(relativePath: string, base: string): Promise<string> {
  const url = `${base.replace(/\/registry\.json$/, '')}/${relativePath}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.text();
}
