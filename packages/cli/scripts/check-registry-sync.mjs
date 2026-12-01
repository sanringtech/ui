#!/usr/bin/env node
// Guards against a "official" component drifting out of sync across the four
// surfaces that all have to agree for it to actually work end-to-end:
//   registry/registry.json      — what `sanring add <name>` can install
//   registry/components/<name>/ — the source files that entry points at
//   packages/ui/.../<name>/     — the real library implementation
//   public-api.ts               — whether consumers of @sanring/ui can import it
//   docs navigation/pages       — what the docs site claims exists
//
// Root cases this replaces (both bit us before there was any automated check):
// - docs-navigation.ts once listed 10 components with docs pages but no
//   registry entry, so `npx @sanring/cli add <name>` failed for them.
// - a leftover `menu` registry entry (source + registry.json) had no
//   packages/ui implementation, no public API export, and no docs page —
//   `sanring add menu` would have installed source for a component that was
//   never actually part of the library.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '../../..');
const DOCS_NAV_PATH = join(REPO_ROOT, 'apps/docs/src/app/navigation/docs-navigation.ts');
const DOCS_ROUTES_PATH = join(REPO_ROOT, 'apps/docs/src/app/app.routes.ts');
const DOCS_PAGES_DIR = join(REPO_ROOT, 'apps/docs/src/app/pages/components');
const REGISTRY_JSON_PATH = join(REPO_ROOT, 'registry/registry.json');
const REGISTRY_SPECS_PATH = join(REPO_ROOT, 'registry/specs.json');
const REGISTRY_COMPONENTS_DIR = join(REPO_ROOT, 'registry/components');
const REGISTRY_BLOCKS_DIR = join(REPO_ROOT, 'registry/blocks');
const UI_COMPONENTS_DIR = join(REPO_ROOT, 'packages/ui/src/lib/components');
const PUBLIC_API_PATH = join(REPO_ROOT, 'packages/ui/src/public-api.ts');
const DOCS_BLOCK_PAGES_DIR = join(REPO_ROOT, 'apps/docs/src/app/pages/blocks');
const DOCS_BLOCKS_CATALOG_PATH = join(DOCS_BLOCK_PAGES_DIR, 'blocks.catalog.ts');
const MCP_SOURCE_PATH = join(REPO_ROOT, 'packages/cli/src/commands/mcp.ts');
const MCP_DOCS_PAGE_PATH = join(REPO_ROOT, 'apps/docs/src/app/pages/mcp/mcp-page.component.ts');
const CLI_PACKAGE_JSON_PATH = join(REPO_ROOT, 'packages/cli/package.json');
const DOCS_CHANGELOG_PATH = join(REPO_ROOT, 'apps/docs/src/app/pages/changelog/component-changelog.ts');

// Directories under packages/ui/src/lib/components that are shared code, not
// a component with its own registry/docs entry.
const UI_NON_COMPONENT_ENTRIES = new Set(['shared']);

let hasError = false;
let hasWarning = false;

function fail(message, items) {
  hasError = true;
  console.error(`✖ ${message}`);
  for (const item of items) console.error(`  - ${item}`);
  console.error('');
}

function warn(message, items) {
  hasWarning = true;
  console.warn(`⚠ ${message}`);
  for (const item of items) console.warn(`  - ${item}`);
  console.warn('');
}

// --- gather each surface -----------------------------------------------

function getRegistry() {
  return JSON.parse(readFileSync(REGISTRY_JSON_PATH, 'utf-8'));
}

function getRegistryComponentNames(registry) {
  return registry.components.map((c) => c.name);
}

function getRegistryDirNames() {
  return readdirSync(REGISTRY_COMPONENTS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
}

function getRegistryBlockNames(registry) {
  return (registry.blocks ?? []).map((block) => block.name);
}

function getRegistryBlockDirNames() {
  if (!existsSync(REGISTRY_BLOCKS_DIR)) return [];
  return readdirSync(REGISTRY_BLOCKS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
}

function getUiComponentDirNames() {
  return readdirSync(UI_COMPONENTS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !UI_NON_COMPONENT_ENTRIES.has(e.name))
    .map((e) => e.name);
}

function getPublicApiExportedNames() {
  const source = readFileSync(PUBLIC_API_PATH, 'utf-8');
  // Anchored to the start of the line (ignoring leading whitespace) so a
  // commented-out `// export * from ...` isn't picked up as still exported.
  return [...source.matchAll(/^\s*export \* from '\.\/lib\/components\/([a-z0-9-]+)';/gm)].map(
    (m) => m[1],
  );
}

function getDocsComponentIds() {
  const source = readFileSync(DOCS_NAV_PATH, 'utf-8');
  const typeMatch = source.match(/export type DocsComponentId =\s*([\s\S]*?);/);
  if (!typeMatch) {
    console.error('✖ Could not find "export type DocsComponentId" in docs-navigation.ts');
    process.exit(1);
  }
  return [...typeMatch[1].matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
}

function getDocsPageDirNames() {
  if (!existsSync(DOCS_PAGES_DIR)) return [];
  return readdirSync(DOCS_PAGES_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((id) => existsSync(join(DOCS_PAGES_DIR, id, `${id}-page.component.ts`)));
}

// Extract `path: '<slug>'` entries scoped to the `path: '<parent>'` route's
// own `children: [...]` array — bracket-matched so it doesn't pick up
// unrelated top-level routes (introduction, theming, ...).
function getRoutedChildIds(parent) {
  const source = readFileSync(DOCS_ROUTES_PATH, 'utf-8');
  const anchor = source.indexOf(`path: '${parent}'`);
  if (anchor === -1) {
    console.error(`✖ Could not find the ${parent} route in app.routes.ts`);
    process.exit(1);
  }
  const childrenStart = source.indexOf('children: [', anchor);
  let depth = 0;
  let end = -1;
  for (let i = childrenStart; i < source.length; i++) {
    if (source[i] === '[') depth++;
    else if (source[i] === ']') {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const block = source.slice(childrenStart, end === -1 ? undefined : end);
  return [...block.matchAll(/path: '([a-z0-9-]+)'/g)].map((m) => m[1]).filter((id) => id !== '');
}

// Block nav entries live in docs-navigation.ts as `path: '/blocks/<id>'`.
function getDocsNavBlockIds() {
  const source = readFileSync(DOCS_NAV_PATH, 'utf-8');
  return [...source.matchAll(/path: '\/blocks\/([a-z0-9-]+)'/g)].map((m) => m[1]);
}

function getDocsBlockPageDirNames() {
  if (!existsSync(DOCS_BLOCK_PAGES_DIR)) return [];
  return readdirSync(DOCS_BLOCK_PAGES_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((id) => existsSync(join(DOCS_BLOCK_PAGES_DIR, id, `${id}-block-page.component.ts`)));
}

function getBlockCatalogIds() {
  if (!existsSync(DOCS_BLOCKS_CATALOG_PATH)) return [];
  const source = readFileSync(DOCS_BLOCKS_CATALOG_PATH, 'utf-8');
  return [...source.matchAll(/^\s*id: '([a-z0-9-]+)',$/gm)].map((m) => m[1]);
}

// Tool names registered in the ListTools handler (`name: 'snake_case',` on
// its own line — the Server's `{ name: 'sanring', version }` doesn't match).
function getMcpToolNames() {
  const source = readFileSync(MCP_SOURCE_PATH, 'utf-8');
  return [...source.matchAll(/^\s*name: '([a-z]+(?:_[a-z]+)+)',$/gm)].map((m) => m[1]);
}

function getDocumentedMcpToolNames() {
  if (!existsSync(MCP_DOCS_PAGE_PATH)) return [];
  const source = readFileSync(MCP_DOCS_PAGE_PATH, 'utf-8');
  return [...source.matchAll(/name: '([a-z]+(?:_[a-z]+)+)'/g)].map((m) => m[1]);
}

// --- compare two surfaces -------------------------------------------------

// EXPECTED_GAPS[key] documents an intentional asymmetry between two surfaces,
// with why, so the check doesn't flag it every run.
const EXPECTED_GAPS = {};

function diffSurfaces({ a, aLabel, b, bLabel, onlyInAFails, onlyInBFails, gapKey }) {
  const aSet = new Set(a);
  const bSet = new Set(b);
  const expected = new Set(EXPECTED_GAPS[gapKey] ?? []);

  const onlyInA = a.filter((id) => !bSet.has(id) && !expected.has(id));
  const onlyInB = b.filter((id) => !aSet.has(id) && !expected.has(id));

  if (onlyInA.length > 0) {
    const report = onlyInA.map((id) => `${id} (in ${aLabel}, missing from ${bLabel})`);
    if (onlyInAFails) fail(`${onlyInA.length} component(s) out of sync: ${aLabel} → ${bLabel}`, report);
    else warn(`${onlyInA.length} component(s) out of sync: ${aLabel} → ${bLabel}`, report);
  }
  if (onlyInB.length > 0) {
    const report = onlyInB.map((id) => `${id} (in ${bLabel}, missing from ${aLabel})`);
    if (onlyInBFails) fail(`${onlyInB.length} component(s) out of sync: ${bLabel} → ${aLabel}`, report);
    else warn(`${onlyInB.length} component(s) out of sync: ${bLabel} → ${aLabel}`, report);
  }
}

// --- run ---------------------------------------------------------------

const registry = getRegistry();
const registryNames = getRegistryComponentNames(registry);
const registryDirs = getRegistryDirNames();
const registryBlockNames = getRegistryBlockNames(registry);
const registryBlockDirs = getRegistryBlockDirNames();
const uiDirs = getUiComponentDirNames();
const publicApiNames = getPublicApiExportedNames();
const docsIds = getDocsComponentIds();
const docsPageDirs = getDocsPageDirNames();
const routedIds = getRoutedChildIds('components');
const routedBlockIds = getRoutedChildIds('blocks');
const navBlockIds = getDocsNavBlockIds();
const blockPageDirs = getDocsBlockPageDirNames();
const blockCatalogIds = getBlockCatalogIds();
const mcpToolNames = getMcpToolNames();
const documentedMcpToolNames = getDocumentedMcpToolNames();
const specNames = existsSync(REGISTRY_SPECS_PATH)
  ? Object.keys(JSON.parse(readFileSync(REGISTRY_SPECS_PATH, 'utf-8')))
  : [];

// 1. registry.json entries must point at files that actually exist —
//    otherwise `sanring add <name>` fails at install time, not at CI time.
for (const component of registry.components) {
  const missingFiles = component.files.filter(
    (relativePath) => !existsSync(join(REGISTRY_COMPONENTS_DIR, relativePath)),
  );
  if (missingFiles.length > 0) {
    fail(
      `registry.json component "${component.name}" lists file(s) that don't exist under registry/components/`,
      missingFiles,
    );
  }
}

for (const block of registry.blocks ?? []) {
  const missingFiles = (block.files ?? []).filter(
    (relativePath) => !existsSync(join(REGISTRY_BLOCKS_DIR, relativePath)),
  );
  if (missingFiles.length > 0) {
    fail(
      `registry.json block "${block.name}" lists file(s) that don't exist under registry/blocks/`,
      missingFiles,
    );
  }
}

diffSurfaces({
  a: registryBlockNames,
  aLabel: 'registry.json blocks[]',
  b: registryBlockDirs,
  bLabel: 'registry/blocks/',
  onlyInAFails: true,
  onlyInBFails: false,
  gapKey: 'registryJsonVsBlocksDir',
});

// 2. registry.json name ↔ registry/components/<name>/ directory.
diffSurfaces({
  a: registryNames,
  aLabel: 'registry.json',
  b: registryDirs,
  bLabel: 'registry/components/',
  onlyInAFails: true, // entry with no source dir — sanring add would fail
  onlyInBFails: false, // orphan source dir nothing points at — dead code, not a user-facing break
  gapKey: 'registryJsonVsRegistryDir',
});

// 3. registry.json name ↔ packages/ui component dir — this is the exact
//    "menu" bug class: a registry entry with no real library implementation.
diffSurfaces({
  a: registryNames,
  aLabel: 'registry.json',
  b: uiDirs,
  bLabel: 'packages/ui/src/lib/components/',
  onlyInAFails: true,
  onlyInBFails: false, // implemented but not yet CLI-installable — normal WIP state
  gapKey: 'registryJsonVsUiLib',
});

// 4. packages/ui component dir ↔ public-api.ts export — an unexported
//    component can't actually be imported by consumers of @sanring/ui.
diffSurfaces({
  a: uiDirs,
  aLabel: 'packages/ui/src/lib/components/',
  b: publicApiNames,
  bLabel: 'public-api.ts',
  onlyInAFails: true,
  onlyInBFails: true, // an export pointing at a non-existent dir would break `ng build` anyway
  gapKey: 'uiLibVsPublicApi',
});

// 5. docs nav id ↔ registry.json name — documented but not installable.
diffSurfaces({
  a: docsIds,
  aLabel: 'docs-navigation.ts',
  b: registryNames,
  bLabel: 'registry.json',
  onlyInAFails: true,
  onlyInBFails: false, // installable but undocumented yet — informational
  gapKey: 'docsVsRegistryJson',
});

// 6. docs nav id ↔ packages/ui component dir — docs describing something
//    that was never actually implemented.
diffSurfaces({
  a: docsIds,
  aLabel: 'docs-navigation.ts',
  b: uiDirs,
  bLabel: 'packages/ui/src/lib/components/',
  onlyInAFails: true,
  onlyInBFails: false, // implemented but not documented yet — normal WIP state
  gapKey: 'docsVsUiLib',
});

// 7. docs nav id ↔ actual <id>-page.component.ts file under pages/components.
diffSurfaces({
  a: docsIds,
  aLabel: 'docs-navigation.ts',
  b: docsPageDirs,
  bLabel: 'pages/components/<id>/<id>-page.component.ts',
  onlyInAFails: true,
  onlyInBFails: false, // an orphan page file nothing links to — dead code, not a user-facing break
  gapKey: 'docsVsPageFile',
});

// 8. docs nav id ↔ route actually registered in app.routes.ts — otherwise the
//    sidebar/search link 404s.
diffSurfaces({
  a: docsIds,
  aLabel: 'docs-navigation.ts',
  b: routedIds,
  bLabel: 'app.routes.ts',
  onlyInAFails: true,
  onlyInBFails: true, // a route with no nav entry is reachable but silently orphaned — worth flagging too
  gapKey: 'docsVsRoutes',
});

diffSurfaces({
  a: docsIds,
  aLabel: 'docs-navigation.ts',
  b: specNames.filter((name) => !name.startsWith('block/')), // block specs are checked in step 9
  bLabel: 'registry/specs.json',
  onlyInAFails: true,
  onlyInBFails: false,
  gapKey: 'docsVsSpecs',
});

// 9. Blocks: every registry block needs a docs route, a nav entry, a page
//    directory, a blocks.catalog.ts entry, and a `block/<name>` spec — the
//    same surfaces a component has, so a new block can't ship undocumented.
const blockSurfaces = [
  { b: routedBlockIds, bLabel: "app.routes.ts (blocks children)", gapKey: 'blocksVsRoutes' },
  { b: navBlockIds, bLabel: "docs-navigation.ts (/blocks/<id>)", gapKey: 'blocksVsNav' },
  { b: blockPageDirs, bLabel: 'pages/blocks/<id>/<id>-block-page.component.ts', gapKey: 'blocksVsPageFile' },
  { b: blockCatalogIds, bLabel: 'blocks.catalog.ts', gapKey: 'blocksVsCatalog' },
  {
    b: specNames.filter((name) => name.startsWith('block/')).map((name) => name.slice('block/'.length)),
    bLabel: 'registry/specs.json (block/<id>)',
    gapKey: 'blocksVsSpecs',
  },
];
for (const surface of blockSurfaces) {
  diffSurfaces({
    a: registryBlockNames,
    aLabel: 'registry.json blocks[]',
    ...surface,
    onlyInAFails: true, // installable block with no docs surface
    onlyInBFails: true, // docs for a block the CLI can't install
  });
}

// 10. MCP: every tool the server registers is documented on the MCP docs
//     page, and the page doesn't document tools that don't exist.
if (mcpToolNames.length === 0) {
  fail('Could not find any MCP tool names in packages/cli/src/commands/mcp.ts', [MCP_SOURCE_PATH]);
}
diffSurfaces({
  a: mcpToolNames,
  aLabel: 'mcp.ts tools',
  b: documentedMcpToolNames,
  bLabel: 'pages/mcp/mcp-page.component.ts',
  onlyInAFails: true,
  onlyInBFails: true,
  gapKey: 'mcpToolsVsDocs',
});

// 11. Docs changelog ↔ published CLI version. The home hero badge reads
//     packages/cli/package.json directly (apps/docs/src/app/cli-version.ts),
//     so it is always correct; this only reminds that the hand-maintained
//     version notes (and the "Updated" badges derived from
//     `cliVersionChangelog[0]`) lack an entry for the release. Until then the
//     badge links to packages/cli/CHANGELOG.md on GitHub. Warn (not fail) so
//     the changesets "Version Packages" PR isn't blocked; the docs entry is
//     expected to follow in a separate docs commit.
{
  const cliVersion = JSON.parse(readFileSync(CLI_PACKAGE_JSON_PATH, 'utf-8')).version;
  const changelogSource = readFileSync(DOCS_CHANGELOG_PATH, 'utf-8');
  const latestDocsVersion = changelogSource
    .split('cliVersionChangelog')[1]
    ?.match(/version:\s*'([^']+)'/)?.[1];
  if (latestDocsVersion !== cliVersion) {
    warn('Docs version notes have no entry for the current @sanring/cli version (home hero badge falls back to CHANGELOG.md on GitHub)', [
      `packages/cli/package.json version: ${cliVersion}`,
      `cliVersionChangelog[0].version: ${latestDocsVersion ?? '(not found)'}`,
      `Add a ${cliVersion} entry at the top of apps/docs/src/app/pages/changelog/component-changelog.ts`,
    ]);
  }
}

const specCheck = spawnSync(process.execPath, [join(__dirname, 'generate-specs.mjs'), '--check'], {
  encoding: 'utf8',
});
if (specCheck.status !== 0) {
  fail(
    'registry/specs.json is stale (docs changed without regenerating specs)',
    [specCheck.stderr.trim() || specCheck.stdout.trim() || 'pnpm --filter @sanring/cli generate-specs'],
  );
}

if (hasError) process.exit(1);

console.log(
  `✔ Registry sync check passed (${docsIds.length} documented, ${registryNames.length} registered, ${uiDirs.length} implemented, ${publicApiNames.length} exported, ${routedIds.length} routed, ${registryBlockNames.length} blocks documented, ${mcpToolNames.length} MCP tools documented)${hasWarning ? ' — with warnings above' : ''}`,
);
