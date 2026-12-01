import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writeRegistryFixture } from '../__tests__/registry-fixture.js';
import {
  createMcpServer,
  parseThemeTokens,
  type AddComponentToolInput,
  type CliToolInput,
  type CliToolResult,
} from './mcp.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface TextToolResult {
  content: Array<{ type: string; text?: string }>;
}

function hasTextToolContent(result: unknown): result is TextToolResult {
  return (
    typeof result === 'object' &&
    result !== null &&
    'content' in result &&
    Array.isArray((result as { content?: unknown }).content)
  );
}

function textContent(result: unknown): string {
  if (!hasTextToolContent(result)) return '';
  return result.content
    .map((item) => (item.type === 'text' ? item.text : ''))
    .filter(Boolean)
    .join('\n');
}

describe('mcp server', () => {
  let registryDir: string;
  let projectDir: string;
  let client: Client | undefined;
  let clientTransport: InMemoryTransport | undefined;
  let serverTransport: InMemoryTransport | undefined;

  beforeEach(async () => {
    registryDir = mkdtempSync(join(tmpdir(), 'sanring-cli-mcp-registry-'));
    projectDir = mkdtempSync(join(tmpdir(), 'sanring-cli-mcp-project-'));
    writeFileSync(join(projectDir, 'angular.json'), '{}', 'utf-8');
    writeRegistryFixture(registryDir, {
      utils: 'export function cn() {}\n',
      utilsPeerDependencies: { clsx: '^2.0.0' },
      widget: 'export const widget = 1;\n',
    });
  });

  afterEach(async () => {
    await client?.close();
    await clientTransport?.close();
    await serverTransport?.close();
    rmSync(projectDir, { recursive: true, force: true });
    rmSync(registryDir, { recursive: true, force: true });
  });

  async function connect(addComponent?: (input: AddComponentToolInput) => Promise<{
    ok: boolean;
    output: string;
  }>): Promise<Client> {
    const server = createMcpServer({ registryUrl: registryDir, addComponent });
    client = new Client(
      { name: 'sanring-cli-mcp-test', version: '0.0.0' },
      { capabilities: {} },
    );
    [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    return client;
  }

  it('lists the tools exposed to AI agents', async () => {
    const testClient = await connect();

    const result = await testClient.listTools();

    expect(result.tools.map((tool) => tool.name)).toEqual([
      'refresh_registry',
      'list_components',
      'diff_component',
      'doctor_project',
      'migration_status',
      'search_components',
      'get_component_info',
      'get_component_spec',
      'plan_component_install',
      'add_component',
      'init_project',
      'remove_component',
      'update_component',
      'get_theme_tokens',
    ]);
  });

  it('searches and describes components through MCP calls', async () => {
    const testClient = await connect();

    const searchResult = await testClient.callTool({
      name: 'search_components',
      arguments: { query: 'fixture' },
    });
    const detailResult = await testClient.callTool({
      name: 'get_component_info',
      arguments: { name: 'widget' },
    });

    expect(textContent(searchResult)).toContain('widget');
    expect(textContent(detailResult)).toContain('Files (1):');
    expect(textContent(detailResult)).toContain('widget/index.ts');
    expect(textContent(detailResult)).toContain('Shared utilities: utils');
    expect(textContent(detailResult)).toContain('clsx@^2.0.0');
  });

  it('returns a tool error instead of killing the server when the registry is unreachable (regression: registry.ts used to process.exit directly)', async () => {
    const brokenRegistryDir = mkdtempSync(join(tmpdir(), 'sanring-cli-mcp-broken-registry-'));
    const server = createMcpServer({ registryUrl: brokenRegistryDir });
    client = new Client({ name: 'sanring-cli-mcp-test', version: '0.0.0' }, { capabilities: {} });
    [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    // Before this fix, fetchRegistry() called process.exit(1) directly on
    // failure, killing this whole long-running MCP server process. Now the
    // thrown RegistryFetchError propagates through the SDK's own request
    // handler, which converts it into a normal JSON-RPC error response (the
    // client surfaces that as a rejected callTool()) instead of the
    // connection simply dying with no response at all.
    await expect(client.callTool({ name: 'list_components', arguments: {} })).rejects.toThrow(
      /Cannot read registry at/,
    );

    // The server process is still alive and can serve a subsequent call —
    // the registry fetch failure didn't take the whole process down with it.
    // (This second call fails the same way since the registry is still
    // broken; what matters is that it gets a clean response at all instead
    // of the connection dying with no response, which is what a killed
    // server process would look like.)
    await expect(client.callTool({ name: 'search_components', arguments: { query: 'x' } })).rejects.toThrow(
      /Cannot read registry at/,
    );

    rmSync(brokenRegistryDir, { recursive: true, force: true });
  });

  it('doctor_project surfaces a dangling componentDep in the registry itself', async () => {
    const registryPath = join(registryDir, 'registry.json');
    const registry = JSON.parse(readFileSync(registryPath, 'utf-8')) as {
      components: Array<{ name: string; componentDeps?: string[] }>;
    };
    registry.components.find((c) => c.name === 'widget')!.componentDeps = ['does-not-exist'];
    writeFileSync(registryPath, JSON.stringify(registry, null, 2), 'utf-8');

    const testClient = await connect();
    const result = await testClient.callTool({
      name: 'doctor_project',
      arguments: { cwd: projectDir },
    });

    const text = textContent(result);
    expect(text).toContain('Registry integrity: 1 issue');
    expect(text).toContain('does-not-exist');
  });

  it('plan_component_install returns files and peer deps without modifying project', async () => {
    const testClient = await connect();

    const result = await testClient.callTool({
      name: 'plan_component_install',
      arguments: { name: 'widget' },
    });

    const text = textContent(result);
    expect(text).toContain('Plan for: sanring add widget');
    expect(text).toContain('widget/index.ts');
    expect(text).toContain('clsx@^2.0.0');
    expect(text).toContain('Run add_component to apply.');
    expect((result as { isError?: boolean }).isError).toBeUndefined();
  });

  it('plan_component_install marks existing files as skipped when cwd is given', async () => {
    const testClient = await connect();

    // widget/index.ts already exists in the project -> should be reported as "exists"
    const existingDir = join(projectDir, 'src/app/components/ui/widget');
    mkdirSync(existingDir, { recursive: true });
    writeFileSync(join(existingDir, 'index.ts'), '// already here\n', 'utf-8');

    const result = await testClient.callTool({
      name: 'plan_component_install',
      arguments: { name: 'widget', cwd: projectDir },
    });

    const text = textContent(result);
    expect(text).toContain('1 new, 1 already exist');
    expect(text).toContain('widget/index.ts (exists, would be skipped)');
    expect(text).toContain('shared/utils.ts (new)');
    expect((result as { isError?: boolean }).isError).toBeUndefined();
  });

  it('plan_component_install rejects a relative cwd', async () => {
    const testClient = await connect();

    const result = await testClient.callTool({
      name: 'plan_component_install',
      arguments: { name: 'widget', cwd: 'relative/path' },
    });

    expect((result as { isError?: boolean }).isError).toBe(true);
    expect(textContent(result)).toContain('must be an absolute path');
  });

  it('returns isError when a component name is not found', async () => {
    const testClient = await connect();

    const detailResult = await testClient.callTool({
      name: 'get_component_info',
      arguments: { name: 'does-not-exist' },
    });
    const planResult = await testClient.callTool({
      name: 'plan_component_install',
      arguments: { name: 'does-not-exist' },
    });

    for (const result of [detailResult, planResult]) {
      expect((result as { isError?: boolean }).isError).toBe(true);
      expect(textContent(result)).toContain('not found');
    }
  });

  it('returns isError for missing or empty string arguments', async () => {
    const testClient = await connect();

    const missingQuery = await testClient.callTool({ name: 'search_components', arguments: {} });
    const emptyQuery = await testClient.callTool({ name: 'search_components', arguments: { query: '  ' } });
    const missingName = await testClient.callTool({ name: 'get_component_info', arguments: {} });
    const missingCwd = await testClient.callTool({ name: 'add_component', arguments: { name: 'widget' } });

    for (const result of [missingQuery, emptyQuery, missingName, missingCwd]) {
      expect((result as { isError?: boolean }).isError).toBe(true);
      expect(textContent(result)).toContain('must be a non-empty string');
    }
  });

  it('returns isError when add_component cwd is not an absolute path', async () => {
    const testClient = await connect();

    const result = await testClient.callTool({
      name: 'add_component',
      arguments: { name: 'widget', cwd: 'relative/path' },
    });

    expect((result as { isError?: boolean }).isError).toBe(true);
    expect(textContent(result)).toContain('must be an absolute path');
  });

  it('runs add_component through the MCP tool boundary', async () => {
    const calls: AddComponentToolInput[] = [];
    const testClient = await connect(async (input) => {
      calls.push(input);
      writeFileSync(join(input.cwd, 'sanring-added.txt'), input.name, 'utf-8');
      return { ok: true, output: 'installed widget' };
    });

    const result = await testClient.callTool({
      name: 'add_component',
      arguments: { name: 'widget', cwd: projectDir },
    });

    expect(calls).toEqual([{ name: 'widget', cwd: projectDir }]);
    expect(existsSync(join(projectDir, 'sanring-added.txt'))).toBe(true);
    expect(textContent(result)).toContain('Successfully added "widget"');
    expect(textContent(result)).toContain('installed widget');
  });

  it('resolves modal via aliases and returns an authoring spec', async () => {
    writeFileSync(
      join(registryDir, 'specs.json'),
      JSON.stringify({
        widget: {
          name: 'widget',
          title: 'Widget',
          aliases: ['modal'],
          anatomy: 'sanring-widget',
          example: '<sanring-widget />',
          accessibility: ["role='group'"],
        },
      }),
      'utf-8',
    );

    const testClient = await connect();
    const searchResult = await testClient.callTool({
      name: 'search_components',
      arguments: { query: 'modal' },
    });
    const specResult = await testClient.callTool({
      name: 'get_component_spec',
      arguments: { name: 'widget' },
    });

    expect(textContent(searchResult)).toContain('widget');
    expect(textContent(specResult)).toContain('sanring-widget');
    expect(textContent(specResult)).toContain("role='group'");
    expect(textContent(specResult)).toContain('Do not invent APIs');
    expect((specResult as { isError?: boolean }).isError).toBeUndefined();
  });

  describe('CLI-spawning tools', () => {
    let cliCalls: CliToolInput[];

    async function connectWithCli(result: CliToolResult = { ok: true, output: 'done' }): Promise<Client> {
      cliCalls = [];
      const server = createMcpServer({
        registryUrl: registryDir,
        runCli: async (input) => {
          cliCalls.push(input);
          return result;
        },
      });
      client = new Client({ name: 'sanring-cli-mcp-test', version: '0.0.0' }, { capabilities: {} });
      [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      return client;
    }

    const isError = (result: unknown) => (result as { isError?: boolean }).isError;

    it('add_component runs `add <name> --yes` through runCli for a registry name', async () => {
      const testClient = await connectWithCli();
      const result = await testClient.callTool({ name: 'add_component', arguments: { name: 'widget', cwd: projectDir } });

      expect(isError(result)).toBeUndefined();
      expect(cliCalls).toEqual([{ command: 'add', args: ['widget', '--yes'], cwd: projectDir }]);
    });

    it('add_component passes blocks with the block/ prefix', async () => {
      writeRegistryFixture(registryDir, { widget: 'export const widget = 1;\n', block: 'export const login = 1;\n' });
      const testClient = await connectWithCli();
      await testClient.callTool({ name: 'add_component', arguments: { name: 'login', cwd: projectDir } });

      expect(cliCalls).toEqual([{ command: 'add', args: ['block/login', '--yes'], cwd: projectDir }]);
    });

    it.each(['add_component', 'remove_component', 'update_component'])(
      '%s rejects flag-like and unknown names before spawning the CLI',
      async (tool) => {
        const testClient = await connectWithCli();
        const flag = await testClient.callTool({ name: tool, arguments: { name: '--force', cwd: projectDir } });
        const short = await testClient.callTool({ name: tool, arguments: { name: '-y', cwd: projectDir } });
        const unknown = await testClient.callTool({ name: tool, arguments: { name: 'does-not-exist', cwd: projectDir } });

        expect(isError(flag)).toBe(true);
        expect(textContent(flag)).toContain('cannot start with "-"');
        expect(isError(short)).toBe(true);
        expect(isError(unknown)).toBe(true);
        expect(textContent(unknown)).toContain('not found');
        expect(cliCalls).toEqual([]);
      },
    );

    it.each([
      ['init_project', {}],
      ['remove_component', { name: 'widget' }],
      ['update_component', { name: 'widget' }],
    ])('%s requires an absolute Angular project cwd', async (tool, extra) => {
      const testClient = await connectWithCli();
      const relative = await testClient.callTool({ name: tool, arguments: { ...extra, cwd: 'relative/path' } });
      const notAngular = await testClient.callTool({ name: tool, arguments: { ...extra, cwd: registryDir } });

      expect(isError(relative)).toBe(true);
      expect(textContent(relative)).toContain('must be an absolute path');
      expect(isError(notAngular)).toBe(true);
      expect(textContent(notAngular)).toContain('angular.json not found');
      expect(cliCalls).toEqual([]);
    });

    it('init_project runs `init --yes --theme <preset>` and validates the preset', async () => {
      const testClient = await connectWithCli();
      const defaultResult = await testClient.callTool({ name: 'init_project', arguments: { cwd: projectDir } });
      await testClient.callTool({ name: 'init_project', arguments: { cwd: projectDir, theme: 'slate' } });
      const bad = await testClient.callTool({ name: 'init_project', arguments: { cwd: projectDir, theme: '--force' } });

      expect(textContent(defaultResult)).toContain('Initialized Sanring UI (theme: default)');
      expect(isError(bad)).toBe(true);
      expect(textContent(bad)).toContain('Invalid "theme"');
      expect(cliCalls).toEqual([
        { command: 'init', args: ['--yes', '--theme', 'default'], cwd: projectDir },
        { command: 'init', args: ['--yes', '--theme', 'slate'], cwd: projectDir },
      ]);
    });

    it('remove_component runs `remove <name> --yes`', async () => {
      const testClient = await connectWithCli();
      const result = await testClient.callTool({ name: 'remove_component', arguments: { name: 'widget', cwd: projectDir } });

      expect(textContent(result)).toContain('Removed "widget"');
      expect(cliCalls).toEqual([{ command: 'remove', args: ['widget', '--yes'], cwd: projectDir }]);
    });

    it('update_component only passes --yes when force is explicitly true', async () => {
      const testClient = await connectWithCli();
      const safe = await testClient.callTool({ name: 'update_component', arguments: { name: 'widget', cwd: projectDir } });
      await testClient.callTool({ name: 'update_component', arguments: { name: 'widget', cwd: projectDir, force: false } });
      const forced = await testClient.callTool({ name: 'update_component', arguments: { name: 'widget', cwd: projectDir, force: true } });
      const truthy = await testClient.callTool({ name: 'update_component', arguments: { name: 'widget', cwd: projectDir, force: 'true' } });

      expect(textContent(safe)).toContain('Locally customized files were skipped');
      expect(textContent(forced)).toContain('force');
      expect(isError(truthy)).toBe(true);
      expect(cliCalls).toEqual([
        { command: 'update', args: ['widget'], cwd: projectDir },
        { command: 'update', args: ['widget'], cwd: projectDir },
        { command: 'update', args: ['widget', '--yes'], cwd: projectDir },
      ]);
    });

    it('surfaces a non-zero CLI exit as a tool error with its output', async () => {
      const testClient = await connectWithCli({ ok: false, output: 'still depended on by x', exitCode: 1 });
      const result = await testClient.callTool({ name: 'remove_component', arguments: { name: 'widget', cwd: projectDir } });

      expect(isError(result)).toBe(true);
      expect(textContent(result)).toContain('exit 1');
      expect(textContent(result)).toContain('still depended on by x');
    });
  });

  it('get_theme_tokens lists dark/light token values and preset overrides', async () => {
    writeRegistryFixture(registryDir, {
      widget: 'export const widget = 1;\n',
      theme: `/* header :root { --not-a-token: 1; } */
:root {
  --sanring-radius: 8px;
  --sanring-background: #111;
}
[data-theme='light'] {
  --sanring-background: #fff;
}
@media (prefers-color-scheme: light) {
  :root:not([data-theme]) { --sanring-background: #fff; }
}
`,
      themePresets: { slate: ':root { --sanring-primary-10: #f1f5f9; }\n' },
    });
    const testClient = await connect();
    const result = await testClient.callTool({ name: 'get_theme_tokens', arguments: {} });
    const text = textContent(result);

    expect(text).toContain('--sanring-radius: 8px');
    expect(text).toContain('--sanring-background: #111  | light: #fff');
    expect(text).not.toContain('--not-a-token');
    expect(text).toContain('slate: overrides --sanring-primary-10');
    expect(text).toContain('warm: (preset file unavailable');
  });

  it('parseThemeTokens reads the real registry theme.css', () => {
    const css = readFileSync(join(__dirname, '../../../../registry/shared/theme.css'), 'utf-8');
    const tokens = parseThemeTokens(css);
    const background = tokens.find((token) => token.name === '--sanring-background');

    expect(tokens.length).toBeGreaterThan(50);
    expect(background?.dark).toBeTruthy();
    expect(background?.light).toBeTruthy();
    expect(tokens.find((token) => token.name === '--sanring-radius')?.light).toBeUndefined();
  });

  it('get_component_spec resolves block specs by bare name and block/ prefix', async () => {
    writeRegistryFixture(registryDir, { widget: 'export const widget = 1;\n', block: 'export const login = 1;\n' });
    writeFileSync(
      join(registryDir, 'specs.json'),
      JSON.stringify({
        'block/login': {
          name: 'block/login',
          kind: 'block',
          title: 'Login',
          componentDeps: ['widget'],
          files: ['login/index.ts'],
          usageImport: "import { LoginComponent } from './components/ui/login';",
          example: '<sanring-login />',
        },
      }),
      'utf-8',
    );

    const testClient = await connect();
    const bare = await testClient.callTool({ name: 'get_component_spec', arguments: { name: 'login' } });
    const prefixed = await testClient.callTool({ name: 'get_component_spec', arguments: { name: 'block/login' } });

    for (const result of [bare, prefixed]) {
      expect((result as { isError?: boolean }).isError).toBeUndefined();
      expect(textContent(result)).toContain('block/login — Login');
      expect(textContent(result)).toContain('Components used: widget');
      expect(textContent(result)).toContain('login/index.ts');
      expect(textContent(result)).toContain('<sanring-login />');
    }
  });

  it('every registry block has a spec in the real registry/specs.json', () => {
    const repoRegistry = join(__dirname, '../../../../registry');
    const registry = JSON.parse(readFileSync(join(repoRegistry, 'registry.json'), 'utf-8')) as {
      blocks?: Array<{ name: string; componentDeps?: string[]; files: string[] }>;
    };
    const specs = JSON.parse(readFileSync(join(repoRegistry, 'specs.json'), 'utf-8')) as Record<
      string,
      { kind?: string; componentDeps?: string[]; files?: string[]; example?: string; usageImport?: string }
    >;
    for (const block of registry.blocks ?? []) {
      const spec = specs[`block/${block.name}`];
      expect(spec, block.name).toBeDefined();
      expect(spec.kind).toBe('block');
      expect(spec.componentDeps).toEqual(block.componentDeps ?? []);
      expect(spec.files).toEqual(block.files);
      expect(spec.example, block.name).toBeTruthy();
      expect(spec.usageImport, block.name).toBeTruthy();
    }
  });

  it('returns isError when get_component_spec has no specs.json', async () => {
    const testClient = await connect();
    const result = await testClient.callTool({
      name: 'get_component_spec',
      arguments: { name: 'widget' },
    });

    expect((result as { isError?: boolean }).isError).toBe(true);
    expect(textContent(result)).toContain('No authoring spec');
  });
});
