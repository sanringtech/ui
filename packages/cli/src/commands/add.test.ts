import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import type { Registry, RegistryComponent, RegistryShared } from '../registry.js';
import { hashContent, readConfig, writeConfig } from '../utils.js';
import { writeRegistryFixture } from '../__tests__/registry-fixture.js';
import {
  addCommand,
  collectOverwriteCandidates,
  collectPeerDeps,
  parseComponentRef,
  resolveInstallSet,
} from './add.js';

const REPO_REGISTRY_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../../registry');

function readRepoRegistry(): Registry {
  return JSON.parse(readFileSync(join(REPO_REGISTRY_DIR, 'registry.json'), 'utf-8')) as Registry;
}

const TIPTAP_PEERS = ['@tiptap/core', '@tiptap/extensions', '@tiptap/pm', '@tiptap/starter-kit'];

function component(overrides: Partial<RegistryComponent> & { name: string }): RegistryComponent {
  return { description: '', files: [`${overrides.name}/index.ts`], ...overrides };
}

const registry: Registry = {
  name: 'test',
  shared: [],
  components: [
    component({ name: 'badge' }),
    component({ name: 'tag', componentDeps: ['badge'] }),
    component({ name: 'button' }),
    component({ name: 'select', componentDeps: ['listbox'] }),
    component({ name: 'listbox', componentDeps: ['select'] }), // cycle
  ],
};

describe('resolveInstallSet', () => {
  it('includes only the requested component when it has no dependencies', () => {
    const { toInstall, autoAdded, missing } = resolveInstallSet(['button'], registry);
    expect(toInstall.map((c) => c.name)).toEqual(['button']);
    expect(autoAdded).toEqual([]);
    expect(missing).toEqual([]);
  });

  it('pulls in componentDeps and marks them as auto-added', () => {
    const { toInstall, autoAdded, missing } = resolveInstallSet(['tag'], registry);
    expect(toInstall.map((c) => c.name)).toEqual(['tag', 'badge']);
    expect(autoAdded).toEqual(['badge']);
    expect(missing).toEqual([]);
  });

  it('does not mark a dependency as auto-added if it was also explicitly requested', () => {
    const { toInstall, autoAdded } = resolveInstallSet(['tag', 'badge'], registry);
    expect(toInstall.map((c) => c.name)).toEqual(['tag', 'badge']);
    expect(autoAdded).toEqual([]);
  });

  it('dedupes a shared dependency requested by multiple components', () => {
    const { toInstall, autoAdded } = resolveInstallSet(['tag', 'button'], registry);
    expect(toInstall.map((c) => c.name)).toEqual(['tag', 'button', 'badge']);
    expect(autoAdded).toEqual(['badge']);
  });

  it('reports unknown requested component names as missing', () => {
    const { toInstall, missing } = resolveInstallSet(['nope', 'button'], registry);
    expect(missing).toEqual(['nope']);
    expect(toInstall.map((c) => c.name)).toEqual(['button']);
  });

  it('does not infinite-loop on a componentDeps cycle', () => {
    const { toInstall, missing } = resolveInstallSet(['select'], registry);
    expect(toInstall.map((c) => c.name).sort()).toEqual(['listbox', 'select']);
    expect(missing).toEqual([]);
  });
});

describe('collectPeerDeps', () => {
  const shared: RegistryShared[] = [
    {
      name: 'utils',
      description: '',
      file: 'shared/utils.ts',
      peerDependencies: { clsx: '^2.0.0' },
    },
  ];

  it('merges peerDependencies across components and their sharedDeps', () => {
    const components: RegistryComponent[] = [
      component({
        name: 'a',
        peerDependencies: { '@angular/cdk': '^22.0.0' },
        sharedDeps: ['utils'],
      }),
      component({ name: 'b', peerDependencies: { '@lucide/angular': '^1.0.0' } }),
    ];
    expect(collectPeerDeps(components, shared)).toEqual({
      '@angular/cdk': '^22.0.0',
      '@lucide/angular': '^1.0.0',
      clsx: '^2.0.0',
    });
  });

  it('returns an empty object when nothing has peer dependencies', () => {
    expect(collectPeerDeps([component({ name: 'a' })], [])).toEqual({});
  });

  it('keeps elkjs when collecting peers for an org-chart-like block', () => {
    expect(
      collectPeerDeps(
        [component({ name: 'org-chart', peerDependencies: { elkjs: '^0.12.0' } })],
        [],
      ),
    ).toEqual({ elkjs: '^0.12.0' });
  });

  // rich-text-editor loads Tiptap with dynamic import(), which `sanring build`
  // cannot see, so its peers are hand-written (ADR-0003). All @tiptap/* must
  // share one range or @tiptap/pm is installed twice.
  it('collects every @tiptap peer for rich-text-editor at one shared range', () => {
    const repo = readRepoRegistry();
    const { toInstall } = resolveInstallSet(['rich-text-editor'], repo);
    const peers = collectPeerDeps(toInstall, repo.shared);

    const tiptap = Object.entries(peers).filter(([name]) => name.startsWith('@tiptap/'));
    expect(tiptap.map(([name]) => name).sort()).toEqual(TIPTAP_PEERS);
    expect(new Set(tiptap.map(([, range]) => range)).size).toBe(1);
    expect(peers).not.toHaveProperty('@floating-ui/dom');
  });
});

describe('parseComponentRef', () => {
  it('has no alias when there is no colon', () => {
    expect(parseComponentRef('button')).toEqual({ name: 'button' });
  });

  it('splits alias from component name at the first colon', () => {
    expect(parseComponentRef('myteam:button')).toEqual({ alias: 'myteam', name: 'button' });
  });
});

describe('collectOverwriteCandidates', () => {
  const shared: RegistryShared[] = [
    { name: 'utils', description: '', file: 'shared/utils.ts' },
    { name: 'styles', description: '', file: 'shared/component-styles.ts' },
  ];

  it('returns existing shared and component files that force would overwrite', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sanring-cli-add-'));
    const componentBasePath = join(dir, 'components');
    const sharedDestDir = join(componentBasePath, 'shared');

    try {
      mkdirSync(sharedDestDir, { recursive: true });
      mkdirSync(join(componentBasePath, 'button'), { recursive: true });
      writeFileSync(join(sharedDestDir, 'utils.ts'), 'local utils', { flag: 'w' });
      writeFileSync(join(componentBasePath, 'button', 'index.ts'), 'local button', { flag: 'w' });

      const candidates = collectOverwriteCandidates(
        [
          component({ name: 'button', sharedDeps: ['utils', 'styles'] }),
          component({ name: 'badge' }),
        ],
        shared,
        componentBasePath,
        sharedDestDir,
      );

      expect(candidates.map((candidate) => candidate.label)).toEqual([
        'shared/utils.ts',
        'button/index.ts',
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('returns an empty list when target files do not exist', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sanring-cli-add-'));

    try {
      expect(
        collectOverwriteCandidates(
          [component({ name: 'button', sharedDeps: ['utils'] })],
          shared,
          join(dir, 'components'),
          join(dir, 'components', 'shared'),
        ),
      ).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // Defense in depth: even if an unvalidated registry object reaches this
  // code, destination paths must not resolve outside their base directory.
  it('throws instead of resolving a destination outside the component directory', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sanring-cli-add-'));

    try {
      expect(() =>
        collectOverwriteCandidates(
          [component({ name: 'button', files: ['button/../../../outside.ts'] })],
          shared,
          join(dir, 'components'),
          join(dir, 'components', 'shared'),
        ),
      ).toThrow(/outside/);
      expect(() =>
        collectOverwriteCandidates(
          [component({ name: '../escape' })],
          shared,
          join(dir, 'components'),
          join(dir, 'components', 'shared'),
        ),
      ).toThrow(/outside/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('addCommand (integration)', () => {
  let projectDir: string;
  let registryDir: string;
  let originalCwd: string;

  beforeEach(() => {
    originalCwd = process.cwd();
    projectDir = mkdtempSync(join(tmpdir(), 'sanring-cli-project-'));
    registryDir = mkdtempSync(join(tmpdir(), 'sanring-cli-registry-'));
    writeFileSync(join(projectDir, 'angular.json'), '{}', 'utf-8');
    writeRegistryFixture(registryDir, {
      utils: 'export function cn() {}\n',
      widget: 'export const widget = 1;\n',
    });
    process.chdir(projectDir);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    addCommand.setOptionValue('dryRun', false);
    addCommand.setOptionValue('check', false);
    addCommand.setOptionValue('diff', false);
    addCommand.setOptionValue('view', false);
    addCommand.setOptionValue('force', false);
    addCommand.setOptionValue('yes', false);
    addCommand.setOptionValue('registry', undefined);
  });

  afterEach(() => {
    process.chdir(originalCwd);
    rmSync(projectDir, { recursive: true, force: true });
    rmSync(registryDir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('writes component and shared files, and records their baseline hash', async () => {
    await addCommand.parseAsync(['widget', '--registry', registryDir], { from: 'user' });

    const componentFile = join(projectDir, 'src/app/components/ui/widget/index.ts');
    const sharedFile = join(projectDir, 'src/app/components/ui/shared/utils.ts');
    expect(existsSync(componentFile)).toBe(true);
    expect(existsSync(sharedFile)).toBe(true);
    expect(readFileSync(componentFile, 'utf-8')).toBe('export const widget = 1;\n');

    const config = readConfig(projectDir);
    expect(config?.componentPath).toBe('src/app/components/ui');
    expect(config?.installedHashes?.['widget/index.ts']).toBe(
      hashContent('export const widget = 1;\n'),
    );
    expect(config?.installedHashes?.['shared/utils.ts']).toBe(
      hashContent('export function cn() {}\n'),
    );
  });

  it('exits 1 with a clean error instead of an unhandled rejection when the registry is unreachable', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args.join(' '));
    });
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit');
    });
    const brokenRegistryDir = mkdtempSync(join(tmpdir(), 'sanring-cli-add-broken-registry-'));

    await expect(
      addCommand.parseAsync(['widget', '--registry', brokenRegistryDir], { from: 'user' }),
    ).rejects.toThrow('process.exit');

    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errors.some((e) => e.includes('Cannot read registry at'))).toBe(true);

    rmSync(brokenRegistryDir, { recursive: true, force: true });
    exitSpy.mockRestore();
  });

  describe('path traversal from an untrusted registry', () => {
    function poisonRegistry(mutate: (registry: Registry) => void): void {
      const registryPath = join(registryDir, 'registry.json');
      const fixture = JSON.parse(readFileSync(registryPath, 'utf-8')) as Registry;
      mutate(fixture);
      writeFileSync(registryPath, JSON.stringify(fixture, null, 2), 'utf-8');
      // The payload the traversal would read/write if it were not rejected.
      writeFileSync(join(registryDir, 'evil.ts'), 'pwned\n', 'utf-8');
    }

    async function expectRejected(args: string[]): Promise<string[]> {
      const errors: string[] = [];
      vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => {
        errors.push(a.join(' '));
      });
      const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
        throw new Error('process.exit');
      });
      await expect(addCommand.parseAsync(args, { from: 'user' })).rejects.toThrow('process.exit');
      expect(exitSpy).toHaveBeenCalledWith(1);
      return errors;
    }

    it('rejects a component file entry with ".." segments and writes nothing', async () => {
      poisonRegistry((r) => {
        r.components[0]!.files = ['widget/../../../../evil.ts'];
      });

      const errors = await expectRejected(['widget', '--registry', registryDir]);

      expect(errors.join('\n')).toContain('components[0].files[0]');
      expect(existsSync(join(projectDir, 'evil.ts'))).toBe(false);
      expect(existsSync(join(projectDir, 'src'))).toBe(false);
    });

    it('rejects an absolute shared.file path', async () => {
      poisonRegistry((r) => {
        r.shared[0]!.file = join(projectDir, 'evil.ts');
      });

      const errors = await expectRejected(['widget', '--registry', registryDir]);

      expect(errors.join('\n')).toContain('shared[0].file');
      expect(existsSync(join(projectDir, 'src'))).toBe(false);
    });

    it('rejects a component name that would escape the component directory', async () => {
      poisonRegistry((r) => {
        r.components[0]!.name = '../../escape';
      });

      const errors = await expectRejected(['../../escape', '--registry', registryDir]);

      expect(errors.join('\n')).toContain('components[0].name');
      expect(existsSync(join(projectDir, 'escape'))).toBe(false);
    });
  });

  it('preserves registries/defaultRegistry from the existing config on write', async () => {
    writeConfig(projectDir, {
      componentPath: 'src/app/components/ui',
      registries: { myteam: 'https://registry.myteam.com' },
      defaultRegistry: 'myteam',
    });

    await addCommand.parseAsync(['widget', '--registry', registryDir], { from: 'user' });

    const config = readConfig(projectDir);
    expect(config?.registries).toEqual({ myteam: 'https://registry.myteam.com' });
    expect(config?.defaultRegistry).toBe('myteam');
  });

  it('resolves an unprefixed name through defaultRegistry and records the aliased key', async () => {
    writeConfig(projectDir, {
      componentPath: 'src/app/components/ui',
      registries: { myteam: registryDir },
      defaultRegistry: 'myteam',
    });

    // `addCommand` is a shared Command instance reused across tests in this
    // file — commander doesn't clear a flag's value between `parseAsync`
    // calls, so an earlier test's `--registry` would otherwise leak in and
    // mask the alias resolution this test means to exercise. Pass an empty
    // value explicitly to override it (falsy, so `resolveRegistrySource`
    // treats it the same as "flag not passed").
    await addCommand.parseAsync(['widget', '--registry', ''], { from: 'user' });

    const config = readConfig(projectDir);
    expect(config?.installedVersions?.['myteam:widget']).toBeDefined();
    expect(config?.installedVersions?.['widget']).toBeUndefined();
  });

  it('resolves an explicit alias:name ref and records the aliased key', async () => {
    writeConfig(projectDir, { componentPath: 'src/app/components/ui', registries: { myteam: registryDir } });

    await addCommand.parseAsync(['myteam:widget', '--registry', ''], { from: 'user' });

    const componentFile = join(projectDir, 'src/app/components/ui/widget/index.ts');
    expect(existsSync(componentFile)).toBe(true);

    const config = readConfig(projectDir);
    expect(config?.installedVersions?.['myteam:widget']).toBeDefined();
  });

  it('refuses to mix registries in a single add without writing anything', async () => {
    writeConfig(projectDir, {
      componentPath: 'src/app/components/ui',
      registries: { myteam: registryDir, other: registryDir },
    });
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

    await addCommand.parseAsync(['myteam:widget', 'other:widget'], { from: 'user' });

    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(existsSync(join(projectDir, 'src/app/components/ui/widget/index.ts'))).toBe(false);
  });

  it('writes shared files to --shared-path and persists that path', async () => {
    await addCommand.parseAsync(
      ['widget', '--registry', registryDir, '--shared-path', 'src/app/shared/sanring'],
      { from: 'user' },
    );

    const sharedFile = join(projectDir, 'src/app/shared/sanring/utils.ts');
    expect(existsSync(sharedFile)).toBe(true);

    const config = readConfig(projectDir);
    expect(config?.sharedPath).toBe('src/app/shared/sanring');
    expect(config?.installedHashes?.['shared/utils.ts']).toBe(
      hashContent('export function cn() {}\n'),
    );
  });

  it('skips an existing file instead of overwriting it without --force', async () => {
    const componentFile = join(projectDir, 'src/app/components/ui/widget/index.ts');
    mkdirSync(join(projectDir, 'src/app/components/ui/widget'), { recursive: true });
    writeFileSync(componentFile, 'hand-written before add ever ran\n', 'utf-8');

    await addCommand.parseAsync(['widget', '--registry', registryDir], { from: 'user' });

    expect(readFileSync(componentFile, 'utf-8')).toBe('hand-written before add ever ran\n');
  });

  it('prompts to update peer dependencies when the installed version spec differs', async () => {
    const logs: string[] = [];
    vi.mocked(console.log).mockImplementation((...args: unknown[]) => {
      logs.push(args.join(' '));
    });

    writeFileSync(
      join(projectDir, 'package.json'),
      JSON.stringify({ dependencies: { '@lucide/angular': '^1.0.0' } }),
      'utf-8',
    );
    const registryJsonPath = join(registryDir, 'registry.json');
    const registryJson = JSON.parse(readFileSync(registryJsonPath, 'utf-8')) as Registry;
    registryJson.components[0].peerDependencies = { '@lucide/angular': '^1.18.0' };
    writeFileSync(registryJsonPath, JSON.stringify(registryJson, null, 2), 'utf-8');

    await addCommand.parseAsync(['widget', '--registry', registryDir, '--dry-run'], {
      from: 'user',
    });

    expect(logs.some((line) => line.includes('Updating peer dependencies'))).toBe(true);
    expect(
      logs.some((line) => line.includes('Would install: npm install @lucide/angular@^1.18.0')),
    ).toBe(true);
  });

  it('installs a block via the block/ prefix and pulls componentDeps', async () => {
    writeRegistryFixture(registryDir, {
      utils: 'export function cn() {}\n',
      widget: 'export const widget = 1;\n',
      block: 'export const login = true;\n',
    });

    await addCommand.parseAsync(['block/login', '--registry', registryDir], { from: 'user' });

    expect(readFileSync(join(projectDir, 'src/app/components/ui/login/index.ts'), 'utf-8')).toBe(
      'export const login = true;\n',
    );
    expect(existsSync(join(projectDir, 'src/app/components/ui/widget/index.ts'))).toBe(true);
  });

  it('dry-runs installing elkjs when adding block/org-chart with that peer', async () => {
    const logs: string[] = [];
    vi.mocked(console.log).mockImplementation((...args: unknown[]) => {
      logs.push(args.join(' '));
    });

    writeRegistryFixture(registryDir, {
      widget: 'export const widget = 1;\n',
      block: 'export const org = true;\n',
    });
    const registryJsonPath = join(registryDir, 'registry.json');
    const registryJson = JSON.parse(readFileSync(registryJsonPath, 'utf-8')) as Registry;
    const login = registryJson.blocks?.[0];
    if (!login) throw new Error('expected fixture block');
    login.name = 'org-chart';
    login.files = ['org-chart/index.ts'];
    login.peerDependencies = { elkjs: '^0.12.0' };
    mkdirSync(join(registryDir, 'blocks', 'org-chart'), { recursive: true });
    writeFileSync(
      join(registryDir, 'blocks', 'org-chart', 'index.ts'),
      'export const org = true;\n',
      'utf-8',
    );
    writeFileSync(registryJsonPath, JSON.stringify(registryJson, null, 2), 'utf-8');

    await addCommand.parseAsync(['block/org-chart', '--registry', registryDir, '--dry-run'], {
      from: 'user',
    });

    expect(logs.some((line) => line.includes('Would install: npm install elkjs@^0.12.0'))).toBe(
      true,
    );
  });

  it('dry-runs installing the @tiptap peers when adding rich-text-editor', async () => {
    const logs: string[] = [];
    vi.mocked(console.log).mockImplementation((...args: unknown[]) => {
      logs.push(args.join(' '));
    });

    await addCommand.parseAsync(['rich-text-editor', '--registry', REPO_REGISTRY_DIR, '--dry-run'], {
      from: 'user',
    });

    const install = logs.find((line) => line.includes('Would install:'));
    for (const peer of TIPTAP_PEERS) {
      expect(install).toContain(`${peer}@^3.31.4`);
    }
    expect(existsSync(join(projectDir, 'src/app/components/ui/rich-text-editor'))).toBe(false);
  });

  it('installs a block by bare name when no component shares that name', async () => {
    writeRegistryFixture(registryDir, {
      widget: 'export const widget = 1;\n',
      block: 'export const login = true;\n',
    });

    await addCommand.parseAsync(['login', '--registry', registryDir], { from: 'user' });

    expect(existsSync(join(projectDir, 'src/app/components/ui/login/index.ts'))).toBe(true);
  });

  it('refuses block/ prefix for a name that is only a component', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args.join(' '));
    });
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);

    await addCommand.parseAsync(['block/widget', '--registry', registryDir], { from: 'user' });

    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errors.some((line) => line.includes('block/widget'))).toBe(true);
    expect(existsSync(join(projectDir, 'src/app/components/ui/widget/index.ts'))).toBe(false);
  });

  it('does not update peer dependencies when the installed version spec already satisfies the minimum', async () => {
    const logs: string[] = [];
    vi.mocked(console.log).mockImplementation((...args: unknown[]) => {
      logs.push(args.join(' '));
    });

    writeFileSync(
      join(projectDir, 'package.json'),
      JSON.stringify({ dependencies: { '@lucide/angular': '^1.20.0' } }),
      'utf-8',
    );
    const registryJsonPath = join(registryDir, 'registry.json');
    const registryJson = JSON.parse(readFileSync(registryJsonPath, 'utf-8')) as Registry;
    registryJson.components[0].peerDependencies = { '@lucide/angular': '^1.18.0' };
    writeFileSync(registryJsonPath, JSON.stringify(registryJson, null, 2), 'utf-8');

    await addCommand.parseAsync(['widget', '--registry', registryDir, '--dry-run'], {
      from: 'user',
    });

    expect(logs.some((line) => line.includes('Already installed: @lucide/angular'))).toBe(true);
    expect(logs.some((line) => line.includes('Updating peer dependencies'))).toBe(false);
    expect(logs.some((line) => line.includes('Would install:'))).toBe(false);
  });
});
