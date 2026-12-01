import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  detectPackageManager,
  fetchFile,
  fetchRegistry,
  installCommand,
  installCommandParts,
  RegistryFetchError,
  expandGithubRegistrySource,
  parseBlockRef,
  validateRegistry,
} from './registry.js';

// Stubbed once at module scope: vi.stubGlobal calls inside describe() bodies
// all run during Vitest's collection phase (before any test executes), so
// stubbing per-describe would have the last describe's mock silently win for
// every test in the file.
const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

describe('detectPackageManager', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'sanring-cli-test-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('detects pnpm from pnpm-lock.yaml', () => {
    writeFileSync(join(dir, 'pnpm-lock.yaml'), '');
    expect(detectPackageManager(dir)).toBe('pnpm');
  });

  it('detects yarn from yarn.lock', () => {
    writeFileSync(join(dir, 'yarn.lock'), '');
    expect(detectPackageManager(dir)).toBe('yarn');
  });

  it('detects bun from bun.lockb', () => {
    writeFileSync(join(dir, 'bun.lockb'), '');
    expect(detectPackageManager(dir)).toBe('bun');
  });

  it('defaults to npm when no lockfile is present', () => {
    expect(detectPackageManager(dir)).toBe('npm');
  });

  it('prefers pnpm over yarn when both lockfiles exist', () => {
    writeFileSync(join(dir, 'pnpm-lock.yaml'), '');
    writeFileSync(join(dir, 'yarn.lock'), '');
    expect(detectPackageManager(dir)).toBe('pnpm');
  });
});

describe('installCommand', () => {
  it('builds the right add command per package manager', () => {
    expect(installCommand('npm', ['clsx@^2.0.0'])).toBe('npm install clsx@^2.0.0');
    expect(installCommand('pnpm', ['clsx@^2.0.0'])).toBe('pnpm add clsx@^2.0.0');
    expect(installCommand('yarn', ['clsx@^2.0.0'])).toBe('yarn add clsx@^2.0.0');
    expect(installCommand('bun', ['clsx@^2.0.0'])).toBe('bun add clsx@^2.0.0');
  });

  it('joins multiple packages with a space', () => {
    expect(installCommand('npm', ['a@1', 'b@2'])).toBe('npm install a@1 b@2');
  });
});

describe('installCommandParts', () => {
  it('builds argv without shell parsing', () => {
    expect(installCommandParts('npm', ['@scope/pkg@^1.0.0', 'plain@2'])).toEqual({
      bin: 'npm',
      args: ['install', '@scope/pkg@^1.0.0', 'plain@2'],
    });
    expect(installCommandParts('pnpm', ['clsx@^2.0.0'])).toEqual({
      bin: 'pnpm',
      args: ['add', 'clsx@^2.0.0'],
    });
  });
});

describe('parseBlockRef', () => {
  it('strips the block/ prefix', () => {
    expect(parseBlockRef('block/login')).toEqual({ preferBlock: true, name: 'login' });
  });

  it('leaves a bare component name unchanged', () => {
    expect(parseBlockRef('button')).toEqual({ preferBlock: false, name: 'button' });
  });
});

describe('expandGithubRegistrySource', () => {
  it('maps github:owner/repo to the main-branch raw registry.json URL', () => {
    expect(expandGithubRegistrySource('github:acme/ui')).toBe(
      'https://raw.githubusercontent.com/acme/ui/main/registry.json',
    );
  });

  it('accepts a #ref or @ref override', () => {
    expect(expandGithubRegistrySource('github:acme/ui#v1')).toBe(
      'https://raw.githubusercontent.com/acme/ui/v1/registry.json',
    );
    expect(expandGithubRegistrySource('github:acme/ui@release')).toBe(
      'https://raw.githubusercontent.com/acme/ui/release/registry.json',
    );
  });

  it('returns undefined for ordinary paths and URLs', () => {
    expect(expandGithubRegistrySource('./registry')).toBeUndefined();
    expect(expandGithubRegistrySource('https://example.com/registry.json')).toBeUndefined();
  });
});

describe('validateRegistry path safety', () => {
  const base = (overrides: { name?: unknown; files?: unknown; sharedFile?: unknown; blocks?: unknown }) => ({
    name: 'test',
    shared: [{ name: 'utils', description: '', file: overrides.sharedFile ?? 'shared/utils.ts' }],
    components: [
      { name: overrides.name ?? 'button', description: '', files: overrides.files ?? ['button/index.ts'] },
    ],
    ...(overrides.blocks ? { blocks: overrides.blocks } : {}),
  });

  it('accepts the official repo registry', () => {
    const officialPath = join(dirname(fileURLToPath(import.meta.url)), '../../../registry/registry.json');
    expect(() => validateRegistry(JSON.parse(readFileSync(officialPath, 'utf-8')))).not.toThrow();
  });

  it.each(['../evil', 'a/b', 'Button', 'with space', '.hidden', '', 'a\0b', '-lead'])(
    'rejects component name %j',
    (name) => {
      expect(() => validateRegistry(base({ name }))).toThrow(/components\[0\]\.name/);
    },
  );

  it('rejects block names outside [a-z0-9-]', () => {
    expect(() =>
      validateRegistry(base({ blocks: [{ name: '../../x', description: '', files: ['x/index.ts'] }] })),
    ).toThrow(/blocks\[0\]\.name/);
  });

  it('rejects shared names outside [a-z0-9-]', () => {
    expect(() =>
      validateRegistry({ ...base({}), shared: [{ name: '../u', description: '', file: 'shared/u.ts' }] }),
    ).toThrow(/shared\[0\]\.name/);
  });

  it.each([
    'button/../../../etc/passwd',
    '../button/index.ts',
    'button/..',
    '/etc/passwd',
    'C:/Windows/system32/x.ts',
    'button\\..\\..\\x.ts',
    'button/index.ts\0.png',
    '',
  ])('rejects component file %j', (file) => {
    expect(() => validateRegistry(base({ files: [file] }))).toThrow(/components\[0\]\.files\[0\]/);
  });

  it('rejects traversal in block files', () => {
    expect(() =>
      validateRegistry(base({ blocks: [{ name: 'login', description: '', files: ['login/../../x.ts'] }] })),
    ).toThrow(/blocks\[0\]\.files\[0\]/);
  });

  it.each(['/abs/utils.ts', 'shared/../../utils.ts', 'shared\\utils.ts'])('rejects shared.file %j', (sharedFile) => {
    expect(() => validateRegistry(base({ sharedFile }))).toThrow(/shared\[0\]\.file/);
  });

  it('still accepts nested relative paths and dotted file names', () => {
    expect(() =>
      validateRegistry(base({ files: ['button/sub/button..spec.ts', 'button/.keep'] })),
    ).not.toThrow();
  });
});

describe('fetchFile path safety', () => {
  it('refuses to read outside a local registry directory', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sanring-cli-fetchfile-'));
    try {
      await expect(fetchFile('../outside.ts', dir)).rejects.toThrow(/outside/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('validateRegistry', () => {
  it('accepts a minimal valid registry', () => {
    expect(
      validateRegistry({
        name: 'test',
        shared: [],
        components: [{ name: 'button', description: 'Button', files: ['button/index.ts'] }],
      }),
    ).toEqual({
      name: 'test',
      shared: [],
      components: [{ name: 'button', description: 'Button', files: ['button/index.ts'] }],
    });
  });

  it('accepts component groups for structured registries', () => {
    expect(
      validateRegistry({
        name: 'test',
        groups: [
          {
            id: 'primitives',
            title: 'Primitives',
            description: 'Foundational building blocks',
            components: ['button'],
          },
        ],
        shared: [],
        components: [{ name: 'button', description: 'Button', files: ['button/index.ts'] }],
      }).groups,
    ).toEqual([
      {
        id: 'primitives',
        title: 'Primitives',
        description: 'Foundational building blocks',
        components: ['button'],
      },
    ]);
  });

  it('accepts an optional blocks array', () => {
    expect(
      validateRegistry({
        name: 'test',
        shared: [],
        components: [{ name: 'button', description: 'Button', files: ['button/index.ts'] }],
        blocks: [{ name: 'login', description: 'Login page', files: ['login/index.ts'] }],
      }).blocks,
    ).toEqual([{ name: 'login', description: 'Login page', files: ['login/index.ts'] }]);
  });

  it('rejects a block whose name collides with a component', () => {
    expect(() =>
      validateRegistry({
        name: 'test',
        shared: [],
        components: [{ name: 'login', description: 'Login input', files: ['login/index.ts'] }],
        blocks: [{ name: 'login', description: 'Login page', files: ['login/index.ts'] }],
      }),
    ).toThrow('blocks[0].name "login" collides with a component');
  });

  it('reports invalid registry fields with paths', () => {
    expect(() =>
      validateRegistry({
        name: 'test',
        shared: [{ name: 'utils', description: 'Utils' }],
        components: [{ name: 'button', description: 'Button', files: 'button/index.ts' }],
        groups: [{ id: 'primitives', title: 'Primitives', components: 'button' }],
      }),
    ).toThrow(
      'groups[0].components must be an array of strings; shared[0].file must be a string; components[0].files must be an array of strings',
    );
  });
});

// fetchRegistry / fetchFile source-resolution priority:
//   1. explicit local path   2. explicit URL   3. bundled local registry   4. remote fallback
describe('fetchRegistry source resolution', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('priority 1: reads registry.json from an explicit local directory', async () => {
    const registry = await fetchRegistry('./registry');
    expect(registry.name).toBe('sanring-ui');
    expect(registry.components.length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects with a RegistryFetchError when the explicit local directory has no registry.json', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sanring-cli-test-'));
    await expect(fetchRegistry(dir)).rejects.toThrow(RegistryFetchError);
    await expect(fetchRegistry(dir)).rejects.toThrow(/Cannot read registry at/);
    rmSync(dir, { recursive: true, force: true });
  });

  // Note: unlike the local-path branch (which appends `registry.json` to a
  // directory path), the URL branch fetches `source` as-is — the URL must
  // point directly at the registry.json file, mirroring how REMOTE_BASE is
  // used for the version-pinned fallback.
  it('priority 2: fetches registry.json from an explicit URL', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'remote-registry', shared: [], components: [] }),
    });
    const registry = await fetchRegistry('https://example.com/registry/registry.json');
    expect(registry.name).toBe('remote-registry');
    expect(fetchMock).toHaveBeenCalledWith('https://example.com/registry/registry.json');
  });

  it('expands github:owner/repo before fetching', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'github-registry', shared: [], components: [] }),
    });
    const registry = await fetchRegistry('github:acme/ui');
    expect(registry.name).toBe('github-registry');
    expect(fetchMock).toHaveBeenCalledWith('https://raw.githubusercontent.com/acme/ui/main/registry.json');
  });

  it('rejects with a RegistryFetchError when the explicit URL request fails', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(fetchRegistry('https://example.com/registry/registry.json')).rejects.toThrow(
      RegistryFetchError,
    );
    fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(fetchRegistry('https://example.com/registry/registry.json')).rejects.toThrow(
      /Cannot fetch registry/,
    );
  });

  it('rejects with a RegistryFetchError when the explicit URL returns an invalid registry', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'bad', shared: [], components: [{ name: 'button' }] }),
    });
    await expect(fetchRegistry('https://example.com/registry/registry.json')).rejects.toThrow(
      RegistryFetchError,
    );
  });

  it('priority 3: falls back to the bundled local registry when no source is given', async () => {
    const registry = await fetchRegistry();
    expect(registry.name).toBe('sanring-ui');
    expect(registry.components.length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('fetchFile source resolution', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('reads a file from an explicit local directory', async () => {
    const content = await fetchFile('components/button/button.directive.ts', './registry');
    expect(content).toContain('class');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('falls back to the bundled local registry when no source is given', async () => {
    const content = await fetchFile('components/button/button.directive.ts');
    expect(content).toContain('class');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
