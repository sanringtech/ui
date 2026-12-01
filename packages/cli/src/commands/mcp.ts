import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import {
  createRegistryIndex,
  createRegistryGroups,
  fetchFile,
  fetchRegistry,
  findRegistryItem,
  isRegistryBlock,
  registryInstallables,
  registryItemRemotePath,
  type Registry,
  type RegistryComponent,
} from '../registry.js';
import { safeJoin } from '../path-safety.js';
import { findRegistryReferenceIssues } from '../registry-integrity.js';
import { isAngularProject, readConfig, resolveComponentBasePath, resolveRegistrySource, semverLte } from '../utils.js';
import { fetchComponentSpecs, formatComponentSpec, rankRegistryItems } from '../component-spec.js';
import { resolveInstallSet, collectPeerDeps } from './add.js';
import { registryRelativePath } from './diff.js';
import { THEME_PRESETS, type ThemePreset } from './init.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getCliVersion(): string {
  try {
    // __dirname is dist/commands/ at runtime; package.json is two levels up
    const pkg = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf-8')) as {
      version: string;
    };
    return pkg.version;
  } catch {
    return 'unknown';
  }
}

function formatComponentDetail(
  component: RegistryComponent,
  registry: Registry,
): string {
  const registryIndex = createRegistryIndex(registry);
  const { toInstall, autoAdded } = resolveInstallSet([component.name], registryIndex);
  const peerDeps = collectPeerDeps(toInstall, registryIndex);

  const lines: string[] = [
    `${component.name} — ${component.description}`,
    '',
    `Files (${component.files.length}):`,
    ...component.files.map((f) => `  ${f}`),
  ];

  if (autoAdded.length > 0) {
    lines.push('', `Auto-installed component dependencies: ${autoAdded.join(', ')}`);
  }
  if (component.sharedDeps?.length) {
    lines.push(`Shared utilities: ${component.sharedDeps.join(', ')}`);
  }
  if (Object.keys(peerDeps).length > 0) {
    lines.push('', 'Peer dependencies (installed into your Angular project):');
    for (const [pkg, ver] of Object.entries(peerDeps)) {
      lines.push(`  ${pkg}@${ver}`);
    }
  }

  return lines.join('\n');
}

function formatGroupedComponents(registry: Registry, components: RegistryComponent[]): string {
  const byName = new Map(components.map((component) => [component.name, component]));
  const printed = new Set<string>();
  const sections: string[] = [];

  for (const group of createRegistryGroups(registry)) {
    const groupComponents = group.components
      .map((name) => byName.get(name))
      .filter((component): component is RegistryComponent => Boolean(component));

    if (groupComponents.length === 0) continue;

    sections.push(
      `${group.title}:`,
      ...groupComponents.map((c) => `  ${c.name.padEnd(24)} ${c.description}`),
    );
    for (const component of groupComponents) printed.add(component.name);
  }

  const ungrouped = components.filter((component) => !printed.has(component.name));
  if (ungrouped.length > 0) {
    sections.push(
      'Other:',
      ...ungrouped.map((c) => `  ${c.name.padEnd(24)} ${c.description}`),
    );
  }

  return sections.join('\n\n');
}

type McpErrorContent = { isError: true; content: [{ type: 'text'; text: string }] };

function requireStrings<T extends string>(
  args: unknown,
  fields: T[],
): { values: Record<T, string> } | McpErrorContent {
  const obj = (args ?? {}) as Record<string, unknown>;
  for (const field of fields) {
    const val = obj[field];
    if (typeof val !== 'string' || val.trim() === '') {
      return {
        isError: true,
        content: [{ type: 'text' as const, text: `Missing or invalid argument: "${field}" must be a non-empty string.` }],
      };
    }
  }
  return { values: Object.fromEntries(fields.map((f) => [f, (obj[f] as string).trim()])) as Record<T, string> };
}

function toolError(text: string): McpErrorContent {
  return { isError: true, content: [{ type: 'text' as const, text }] };
}

/**
 * Validates a component/block name an agent wants to hand to the CLI. The
 * name ends up in argv, so anything that looks like a flag is rejected before
 * the registry lookup (`--force`, `-y`, …), and only names that resolve to a
 * real registry item pass — the CLI never sees free-form agent input.
 */
function resolveCliTarget(
  registry: Registry,
  rawName: string,
): { item: RegistryComponent; isBlock: boolean } | McpErrorContent {
  if (rawName.startsWith('-')) {
    return toolError(`Invalid component name "${rawName}": names cannot start with "-".`);
  }
  const item = findRegistryItem(registry, rawName);
  if (!item) {
    const available = registryInstallables(registry).map((c) => c.name).join(', ');
    return toolError(`Component "${rawName}" not found.\n\nAvailable: ${available}`);
  }
  return { item, isBlock: isRegistryBlock(registry, item) };
}

function validateProjectCwd(cwd: string): McpErrorContent | null {
  if (!isAbsolute(cwd)) return toolError(`"cwd" must be an absolute path, got "${cwd}".`);
  if (!existsSync(join(cwd, 'angular.json'))) {
    return toolError(`"${cwd}" does not appear to be an Angular project root (angular.json not found).`);
  }
  return null;
}

export interface ThemeToken {
  name: string;
  dark: string;
  light?: string;
}

function cssDeclarations(body: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    tokens.set(match[1], match[2].replace(/\s+/g, ' ').trim());
  }
  return tokens;
}

/**
 * Reads the design tokens out of registry/shared/theme.css: the top-level
 * `:root` block is the dark default, `[data-theme='light']` the light
 * overrides. Tokens the light block doesn't redeclare have no `light` value
 * (they're mode-independent, e.g. radii and fonts).
 */
export function parseThemeTokens(css: string): ThemeToken[] {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const dark = cssDeclarations(/(?:^|\})\s*:root\s*\{([^}]*)\}/.exec(stripped)?.[1] ?? '');
  const light = cssDeclarations(/\[data-theme=['"]?light['"]?\]\s*\{([^}]*)\}/.exec(stripped)?.[1] ?? '');
  const tokens: ThemeToken[] = [...dark].map(([name, value]) =>
    light.has(name) ? { name, dark: value, light: light.get(name) } : { name, dark: value },
  );
  for (const [name, value] of light) {
    if (!dark.has(name)) tokens.push({ name, dark: '', light: value });
  }
  return tokens;
}

export type CliToolCommand = 'add' | 'init' | 'remove' | 'update';

export interface CliToolInput {
  command: CliToolCommand;
  /** argv after the command name; the server appends --registry itself. */
  args: string[];
  cwd: string;
}

export interface AddComponentToolInput {
  name: string;
  cwd: string;
}

export interface CliToolResult {
  ok: boolean;
  output: string;
  exitCode?: number | null;
  errorMessage?: string;
}

export type AddComponentToolResult = CliToolResult;

export interface CreateMcpServerOptions {
  registryUrl?: string;
  /** Test seam for add_component; takes precedence over runCli for `add`. */
  addComponent?: (
    input: AddComponentToolInput,
  ) => AddComponentToolResult | Promise<AddComponentToolResult>;
  /** Test seam for every tool that spawns the CLI (add/init/remove/update). */
  runCli?: (input: CliToolInput) => CliToolResult | Promise<CliToolResult>;
}

export function createMcpServer(options: CreateMcpServerOptions = {}): Server {
  // No fixed project/cwd exists for a stdio MCP server (each tool call gets
  // its own `cwd`), so there's no sanring.config.json to resolve an alias
  // against here — this is purely the flagOverride case of resolveRegistrySource.
  const registryUrl = resolveRegistrySource(undefined, null, options.registryUrl);

  const runCli = options.runCli ?? (({ command, args, cwd }: CliToolInput): Promise<CliToolResult> => {
    return new Promise((resolve) => {
      const cliBin = join(__dirname, '../index.js');
      const cliArgs = [cliBin, command, ...args];
      if (registryUrl) cliArgs.push('--registry', registryUrl);

      const chunks: string[] = [];
      // stdin is a pipe (not a TTY), so any confirmPrompt the CLI reaches
      // without --yes resolves to "no" instead of blocking.
      const child = spawn(process.execPath, cliArgs, { cwd, timeout: 120_000 });

      child.stdout.on('data', (d: Buffer) => chunks.push(d.toString()));
      child.stderr.on('data', (d: Buffer) => chunks.push(d.toString()));

      child.on('error', (err) => {
        resolve({ ok: false, output: chunks.join('').trim(), errorMessage: err.message });
      });

      child.on('close', (code) => {
        const output = chunks.join('').trim();
        resolve(code !== 0 ? { ok: false, output, exitCode: code } : { ok: true, output });
      });
      child.stdin.end();
    });
  });
  const addComponent = options.addComponent ?? (({ name: target, cwd }: AddComponentToolInput) =>
    runCli({ command: 'add', args: [target, '--yes'], cwd }));

  const formatCliResult = (label: string, result: CliToolResult, success: string) => {
    if (result.errorMessage) return toolError(`Failed to run ${label}: ${result.errorMessage}`);
    if (!result.ok) {
      return toolError(`${label} failed (exit ${result.exitCode ?? 'unknown'}):\n\n${result.output}`);
    }
    return { content: [{ type: 'text' as const, text: `${success}\n\n${result.output}`.trim() }] };
  };

  let cachedRegistry: Registry | null = null;
  let cachedSpecs: Awaited<ReturnType<typeof fetchComponentSpecs>> | null = null;
  let cachedAt = 0;
  const CACHE_TTL_MS = 30_000;
  const getRegistry = async (forceRefresh = false): Promise<Registry> => {
    if (forceRefresh || !cachedRegistry || Date.now() - cachedAt > CACHE_TTL_MS) {
      cachedRegistry = await fetchRegistry(registryUrl);
      cachedSpecs = await fetchComponentSpecs(registryUrl);
      cachedAt = Date.now();
    }
    return cachedRegistry;
  };
  const getSpecs = async (): Promise<NonNullable<typeof cachedSpecs>> => {
    await getRegistry();
    return cachedSpecs ?? {};
  };

  const server = new Server(
    { name: 'sanring', version: getCliVersion() },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'refresh_registry',
        description: 'Refresh the registry cache for long-running agent sessions. Safe and read-only.',
        inputSchema: { type: 'object' as const, properties: {} },
      },
      {
        name: 'list_components',
        description: 'List all available Sanring UI components with their names and descriptions.',
        inputSchema: { type: 'object' as const, properties: {} },
      },
      {
        name: 'diff_component',
        description: 'Read-only comparison of an installed component against the current registry. Does not write files.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: { type: 'string', description: 'Component name' },
            cwd: { type: 'string', description: 'Absolute Angular project root' },
          },
          required: ['name', 'cwd'],
        },
      },
      {
        name: 'doctor_project',
        description: 'Read-only project and registry health checks for an Angular project.',
        inputSchema: {
          type: 'object' as const,
          properties: { cwd: { type: 'string', description: 'Absolute Angular project root' } },
          required: ['cwd'],
        },
      },
      {
        name: 'migration_status',
        description: 'Read-only check for registry migrations affecting installed components.',
        inputSchema: {
          type: 'object' as const,
          properties: { cwd: { type: 'string', description: 'Absolute Angular project root' } },
          required: ['cwd'],
        },
      },
      {
        name: 'search_components',
        description:
          'Search Sanring UI components by name, description, or alias (e.g. modal → dialog / alert-dialog). Ranked by relevance. Call get_component_spec next before writing templates.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            query: { type: 'string', description: 'Search term' },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_component_info',
        description:
          'Install details for a Sanring UI component: files, auto-installed component dependencies, shared utilities, and peer dependencies. For selectors, anatomy, API, and accessibility, call get_component_spec.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: {
              type: 'string',
              description: "Component name (e.g. 'button', 'dialog', 'accordion')",
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'get_component_spec',
        description:
          'Authoring contract for a Sanring UI component or block: real selectors, anatomy, API, accessibility, keyboard, and a canonical example (blocks: composition, files, setup code, and usage). Call this before writing Angular templates. Do not invent APIs.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: {
              type: 'string',
              description: "Component or block name (e.g. 'dialog', 'select', 'login', 'block/login')",
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'plan_component_install',
        description:
          'Preview what would happen if you added a Sanring UI component: which files would be written, which component dependencies would be auto-installed, and which peer packages would need to be installed. Does not modify the project. Pass "cwd" to check against the actual project — files that already exist there are marked and would be skipped (not overwritten) by add_component.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: {
              type: 'string',
              description: "Component name to preview (e.g. 'button', 'dialog')",
            },
            cwd: {
              type: 'string',
              description:
                'Optional. Absolute path to the Angular project root (the directory containing angular.json). When given, each file is checked against the project so the preview matches what add_component would actually do.',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'add_component',
        description:
          'Add a Sanring UI component to an Angular project: writes the component source files, installs its peer dependencies via the project package manager, and pulls in any component dependencies automatically. Existing files are left untouched and skipped, never overwritten — this tool cannot force-overwrite. Call plan_component_install first (with the same "cwd") to preview exactly which files would be written vs. skipped.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: { type: 'string', description: 'Component name to install' },
            cwd: {
              type: 'string',
              description:
                'Absolute path to the Angular project root (the directory containing angular.json)',
            },
          },
          required: ['name', 'cwd'],
        },
      },
      {
        name: 'init_project',
        description:
          'Initialize Sanring UI in an Angular project (runs `sanring init --yes`): writes sanring.config.json and src/sanring-theme.css, adds the theme @import to the global stylesheet, and installs base dependencies (clsx, tailwind-merge). An existing theme file is kept, not overwritten. Run this once before add_component.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            cwd: {
              type: 'string',
              description: 'Absolute path to the Angular project root (the directory containing angular.json)',
            },
            theme: {
              type: 'string',
              enum: [...THEME_PRESETS],
              description: `Optional theme preset (${THEME_PRESETS.join(', ')}). Defaults to "default". Call get_theme_tokens to inspect presets.`,
            },
          },
          required: ['cwd'],
        },
      },
      {
        name: 'remove_component',
        description:
          'Remove an installed Sanring UI component or block from an Angular project (runs `sanring remove <name> --yes`). Refuses when another installed component still depends on it; shared utilities and files you customized are preserved.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: { type: 'string', description: 'Installed component or block name (e.g. "button", "block/login")' },
            cwd: {
              type: 'string',
              description: 'Absolute path to the Angular project root (the directory containing angular.json)',
            },
          },
          required: ['name', 'cwd'],
        },
      },
      {
        name: 'update_component',
        description:
          'Pull registry changes into an installed component (runs `sanring update <name>`). Files untouched since install and files newly added to the registry are applied; files you customized locally are skipped and listed, never overwritten — unless "force" is true, which applies every change (`--yes`). Call diff_component first to see what differs.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            name: { type: 'string', description: 'Installed component or block name' },
            cwd: {
              type: 'string',
              description: 'Absolute path to the Angular project root (the directory containing angular.json)',
            },
            force: {
              type: 'boolean',
              description: 'Overwrite locally customized files with the registry version. Defaults to false.',
            },
          },
          required: ['name', 'cwd'],
        },
      },
      {
        name: 'get_theme_tokens',
        description:
          'Read-only list of Sanring design tokens (CSS custom properties) from the registry theme.css with their default dark and light values, plus the theme presets accepted by init_project and the tokens each preset overrides.',
        inputSchema: { type: 'object' as const, properties: {} },
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
      case 'refresh_registry': {
        const registry = await getRegistry(true);
        return { content: [{ type: 'text' as const, text: `Registry refreshed: ${registryInstallables(registry).length} installable items available.` }] };
      }

      case 'diff_component': {
        const validated = requireStrings(args, ['name', 'cwd']);
        if ('isError' in validated) return validated;
        const { name: componentName, cwd } = validated.values;
        if (!isAbsolute(cwd) || !isAngularProject(cwd)) {
          return { isError: true, content: [{ type: 'text' as const, text: '`cwd` must be an absolute Angular project root.' }] };
        }
        const registry = await getRegistry();
        const component = findRegistryItem(registry, componentName);
        if (!component) return { isError: true, content: [{ type: 'text' as const, text: `Component "${componentName}" not found.` }] };
        const config = readConfig(cwd);
        const base = resolveComponentBasePath(cwd, undefined, config);
        const registryIndex = createRegistryIndex(registry);
        const lines: string[] = [`Diff: ${componentName}`, ''];
        let changed = 0;
        for (const file of component.files) {
          const fileName = registryRelativePath(file, component.name);
          const localPath = safeJoin(base, component.name, fileName);
          if (!existsSync(localPath)) {
            lines.push(`+ ${component.name}/${fileName} (missing locally)`);
            changed++;
            continue;
          }
          const remote = await fetchFile(registryItemRemotePath(file, component.name, registryIndex), registryUrl);
          const same = readFileSync(localPath, 'utf-8') === remote;
          lines.push(`${same ? '✓' : '●'} ${component.name}/${fileName}${same ? '' : ' (changed)'}`);
          if (!same) changed++;
        }
        lines.push('', `${changed} changed file${changed === 1 ? '' : 's'}.`);
        return { content: [{ type: 'text' as const, text: lines.join('\n') }] };
      }

      case 'doctor_project': {
        const validated = requireStrings(args, ['cwd']);
        if ('isError' in validated) return validated;
        const { cwd } = validated.values;
        if (!isAbsolute(cwd)) return { isError: true, content: [{ type: 'text' as const, text: '`cwd` must be absolute.' }] };
        const config = readConfig(cwd);
        const lines = [
          `Angular project: ${isAngularProject(cwd) ? 'yes' : 'no'}`,
          `Config: ${config ? 'present' : 'missing'}`,
          `Theme: ${existsSync(join(cwd, 'src/sanring-theme.css')) ? 'present' : 'missing'}`,
        ];
        try {
          const registry = await getRegistry();
          lines.push(`Registry: reachable (${registryInstallables(registry).length} installable items)`);
          const integrityIssues = findRegistryReferenceIssues(registry);
          if (integrityIssues.length > 0) {
            lines.push(`Registry integrity: ${integrityIssues.length} issue${integrityIssues.length > 1 ? 's' : ''}:`);
            for (const issue of integrityIssues) lines.push(`  - ${issue.message}`);
          } else {
            lines.push('Registry integrity: no dangling references or unparseable peer versions found');
          }
        } catch (error) {
          lines.push(`Registry: unreachable (${error instanceof Error ? error.message : String(error)})`);
        }
        return { content: [{ type: 'text' as const, text: lines.join('\n') }] };
      }

      case 'migration_status': {
        const validated = requireStrings(args, ['cwd']);
        if ('isError' in validated) return validated;
        const { cwd } = validated.values;
        if (!isAbsolute(cwd)) return { isError: true, content: [{ type: 'text' as const, text: '`cwd` must be absolute.' }] };
        const config = readConfig(cwd);
        const registry = await getRegistry();
        const lines: string[] = [];
        for (const [key, version] of Object.entries(config?.installedVersions ?? {})) {
          const name = key.includes(':') ? key.slice(key.indexOf(':') + 1) : key;
          const component = findRegistryItem(registry, name);
          const needed = component?.migrations?.some((migration) => semverLte(version, migration.fromVersion)) ?? false;
          lines.push(`${needed ? '⚠' : '✓'} ${key}: ${version}${needed ? ' migration available' : ' up to date'}`);
        }
        return { content: [{ type: 'text' as const, text: lines.length ? lines.join('\n') : 'No installed version baselines found.' }] };
      }

      case 'list_components': {
        const registry = await getRegistry();
        const items = registryInstallables(registry);
        const lines = formatGroupedComponents(registry, items);
        return {
          content: [
            {
              type: 'text' as const,
              text: `Sanring UI — ${items.length} installable items available:\n\n${lines}`,
            },
          ],
        };
      }

      case 'search_components': {
        const validated = requireStrings(args, ['query']);
        if ('isError' in validated) return validated;
        const { query } = validated.values;
        const registry = await getRegistry();
        const q = query.toLowerCase();
        const items = registryInstallables(registry);
        const matches = rankRegistryItems(items, q, await getSpecs());

        if (matches.length === 0) {
          return {
            content: [
              {
                type: 'text' as const,
                text: `No components matching "${query}". Run list_components to see all available components.`,
              },
            ],
          };
        }

        const lines = matches
          .map((c) => `  ${c.name.padEnd(24)} ${c.description}`)
          .join('\n');
        return {
          content: [
            {
              type: 'text' as const,
              text: `Found ${matches.length} component(s) matching "${query}":\n\n${lines}`,
            },
          ],
        };
      }

      case 'get_component_info': {
        const validated = requireStrings(args, ['name']);
        if ('isError' in validated) return validated;
        const { name: componentName } = validated.values;
        const registry = await getRegistry();
        const component = findRegistryItem(registry, componentName);

        if (!component) {
          const available = registryInstallables(registry).map((c) => c.name).join(', ');
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `Component "${componentName}" not found.\n\nAvailable: ${available}`,
              },
            ],
          };
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: formatComponentDetail(component, registry),
            },
          ],
        };
      }

      case 'get_component_spec': {
        const validated = requireStrings(args, ['name']);
        if ('isError' in validated) return validated;
        const { name: componentName } = validated.values;
        const registry = await getRegistry();
        const component = findRegistryItem(registry, componentName);

        if (!component) {
          const available = registryInstallables(registry).map((c) => c.name).join(', ');
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `Component "${componentName}" not found.\n\nAvailable: ${available}`,
              },
            ],
          };
        }

        // Block specs are keyed `block/<name>` so they never shadow a
        // component; both `login` and `block/login` resolve here.
        const specs = await getSpecs();
        const spec = isRegistryBlock(registry, component)
          ? (specs[`block/${component.name}`] ?? specs[component.name])
          : specs[component.name];
        if (!spec) {
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `No authoring spec for "${component.name}". Call get_component_info for install details, or generate registry/specs.json.`,
              },
            ],
          };
        }

        return {
          content: [{ type: 'text' as const, text: formatComponentSpec(spec) }],
        };
      }

      case 'plan_component_install': {
        const validated = requireStrings(args, ['name']);
        if ('isError' in validated) return validated;
        const { name: componentName } = validated.values;

        const rawCwd = (args as Record<string, unknown> | undefined)?.['cwd'];
        let cwd: string | undefined;
        if (rawCwd !== undefined) {
          if (typeof rawCwd !== 'string' || rawCwd.trim() === '') {
            return {
              isError: true,
              content: [{ type: 'text' as const, text: 'Missing or invalid argument: "cwd" must be a non-empty string.' }],
            };
          }
          if (!isAbsolute(rawCwd)) {
            return {
              isError: true,
              content: [{ type: 'text' as const, text: `"cwd" must be an absolute path, got "${rawCwd}".` }],
            };
          }
          cwd = rawCwd;
        }

        const registry = await getRegistry();
        const component = findRegistryItem(registry, componentName);

        if (!component) {
          const available = registryInstallables(registry).map((c) => c.name).join(', ');
          return {
            isError: true,
            content: [{ type: 'text' as const, text: `Component "${componentName}" not found.\n\nAvailable: ${available}` }],
          };
        }

        const registryIndex = createRegistryIndex(registry);
        const { toInstall, autoAdded } = resolveInstallSet([component.name], registryIndex);
        const peerDeps = collectPeerDeps(toInstall, registryIndex);

        const lines: string[] = [`Plan for: sanring add ${componentName}`, ''];

        if (cwd) {
          const config = readConfig(cwd);
          const componentBasePath = resolveComponentBasePath(cwd, undefined, config);
          const sharedDestDir = config?.sharedPath
            ? resolve(cwd, config.sharedPath)
            : join(componentBasePath, 'shared');

          const sharedNames = new Set(toInstall.flatMap((c) => c.sharedDeps ?? []));
          const fileLines: string[] = [];
          let newCount = 0;
          let skipCount = 0;

          for (const depName of sharedNames) {
            const shared = registryIndex.sharedByName.get(depName);
            if (!shared) continue;
            const fileName = registryRelativePath(shared.file, 'shared');
            const exists = existsSync(safeJoin(sharedDestDir, fileName));
            fileLines.push(`  ${exists ? '~' : '+'} shared/${fileName}${exists ? ' (exists, would be skipped)' : ' (new)'}`);
            if (exists) skipCount++;
            else newCount++;
          }

          for (const c of toInstall) {
            const destDir = safeJoin(componentBasePath, c.name);
            for (const file of c.files) {
              const fileName = registryRelativePath(file, c.name);
              const exists = existsSync(safeJoin(destDir, fileName));
              fileLines.push(`  ${exists ? '~' : '+'} ${c.name}/${fileName}${exists ? ' (exists, would be skipped)' : ' (new)'}`);
              if (exists) skipCount++;
              else newCount++;
            }
          }

          lines.push(
            `Files (${newCount} new, ${skipCount} already exist and would be skipped):`,
            ...fileLines,
          );
        } else {
          const allFiles = toInstall.flatMap((c) => c.files);
          lines.push(`Files to write (${allFiles.length}):`, ...allFiles.map((f) => `  ${f}`));
          lines.push('', 'Pass "cwd" to check which of these already exist in your project.');
        }

        if (autoAdded.length > 0) {
          lines.push('', `Component dependencies (auto-installed): ${autoAdded.join(', ')}`);
        }
        if (Object.keys(peerDeps).length > 0) {
          lines.push('', 'Peer packages to install:');
          for (const [pkg, ver] of Object.entries(peerDeps)) {
            lines.push(`  ${pkg}@${ver}`);
          }
        }
        lines.push('', 'Run add_component to apply.');

        return { content: [{ type: 'text' as const, text: lines.join('\n') }] };
      }

      case 'add_component': {
        const validated = requireStrings(args, ['name', 'cwd']);
        if ('isError' in validated) return validated;
        const { name: componentName, cwd } = validated.values;

        const cwdError = validateProjectCwd(cwd);
        if (cwdError) return cwdError;

        const target = resolveCliTarget(await getRegistry(), componentName);
        if ('isError' in target) return target;

        const result = await addComponent({
          name: target.isBlock ? `block/${target.item.name}` : target.item.name,
          cwd,
        });

        if (result.errorMessage) {
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `Failed to run sanring add: ${result.errorMessage}`,
              },
            ],
          };
        }

        if (!result.ok) {
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text:
                  `sanring add "${componentName}" failed ` +
                  `(exit ${result.exitCode ?? 'unknown'}):\n\n${result.output}`,
              },
            ],
          };
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: `Successfully added "${componentName}" to the project.\n\n${result.output}`,
            },
          ],
        };
      }

      case 'init_project': {
        const validated = requireStrings(args, ['cwd']);
        if ('isError' in validated) return validated;
        const { cwd } = validated.values;
        const cwdError = validateProjectCwd(cwd);
        if (cwdError) return cwdError;

        const rawTheme = (args as Record<string, unknown> | undefined)?.['theme'];
        let theme: ThemePreset = 'default';
        if (rawTheme !== undefined) {
          if (typeof rawTheme !== 'string' || !THEME_PRESETS.includes(rawTheme as ThemePreset)) {
            return toolError(`Invalid "theme": expected one of ${THEME_PRESETS.join(', ')}.`);
          }
          theme = rawTheme as ThemePreset;
        }

        const result = await runCli({ command: 'init', args: ['--yes', '--theme', theme], cwd });
        return formatCliResult('sanring init', result, `Initialized Sanring UI (theme: ${theme}).`);
      }

      case 'remove_component': {
        const validated = requireStrings(args, ['name', 'cwd']);
        if ('isError' in validated) return validated;
        const { name: componentName, cwd } = validated.values;
        const cwdError = validateProjectCwd(cwd);
        if (cwdError) return cwdError;
        const target = resolveCliTarget(await getRegistry(), componentName);
        if ('isError' in target) return target;

        const result = await runCli({ command: 'remove', args: [target.item.name, '--yes'], cwd });
        return formatCliResult(
          `sanring remove "${target.item.name}"`,
          result,
          `Removed "${target.item.name}".`,
        );
      }

      case 'update_component': {
        const validated = requireStrings(args, ['name', 'cwd']);
        if ('isError' in validated) return validated;
        const { name: componentName, cwd } = validated.values;
        const cwdError = validateProjectCwd(cwd);
        if (cwdError) return cwdError;

        const rawForce = (args as Record<string, unknown> | undefined)?.['force'];
        if (rawForce !== undefined && typeof rawForce !== 'boolean') {
          return toolError('Invalid "force": expected a boolean.');
        }
        // Only an explicit boolean true overwrites customized files.
        const force = rawForce === true;

        const target = resolveCliTarget(await getRegistry(), componentName);
        if ('isError' in target) return target;

        const cliArgs = [target.item.name];
        if (force) cliArgs.push('--yes');
        const result = await runCli({ command: 'update', args: cliArgs, cwd });
        return formatCliResult(
          `sanring update "${target.item.name}"`,
          result,
          force
            ? `Updated "${target.item.name}" (force: locally customized files were overwritten).`
            : `Updated "${target.item.name}". Locally customized files were skipped, not overwritten; pass force: true to overwrite them.`,
        );
      }

      case 'get_theme_tokens': {
        const tokens = parseThemeTokens(await fetchFile('shared/theme.css', registryUrl));
        const lines: string[] = [
          `Sanring design tokens (${tokens.length}) — dark is the :root default; light applies under [data-theme='light'].`,
          '',
        ];
        for (const token of tokens) {
          const light = token.light !== undefined ? `  | light: ${token.light}` : '';
          lines.push(`  ${token.name}: ${token.dark || '(unset)'}${light}`);
        }
        lines.push('', `Presets (init_project "theme"): ${THEME_PRESETS.join(', ')}`);
        for (const preset of THEME_PRESETS) {
          if (preset === 'default') {
            lines.push('  default: the values above');
            continue;
          }
          try {
            const overrides = parseThemeTokens(
              await fetchFile(`shared/theme-presets/${preset}.css`, registryUrl),
            );
            lines.push(`  ${preset}: overrides ${overrides.map((token) => token.name).join(', ') || 'nothing'}`);
          } catch {
            lines.push(`  ${preset}: (preset file unavailable in this registry)`);
          }
        }
        lines.push('', 'Customize tokens in src/sanring-theme.css after init; never hard-code colors in components.');
        return { content: [{ type: 'text' as const, text: lines.join('\n') }] };
      }

      default:
        return toolError(`Unknown tool: ${name}`);
    }
  });

  return server;
}

async function startMcpServer(registryUrl?: string): Promise<void> {
  const server = createMcpServer({ registryUrl });
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

export const mcpCommand = new Command('mcp')
  .description(
    'Start the MCP server for AI agent integration (Claude Code, Cursor, Windsurf)',
  )
  .option('--registry <url>', 'custom registry URL or local path')
  .action(async (options: { registry?: string }) => {
    await startMcpServer(options.registry);
  });
