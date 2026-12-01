export const cliTranslations = {
  'cli.page.description':
    'A command-line tool for scaffolding Sanring UI components directly into your project — copy the source, wire up dependencies, and stay in control of the code.',
  'cli.overview.title': 'Overview',
  'cli.overview.body':
    'The @sanring/cli package reads from the same component registry used by this documentation site, and groups its commands by what stage of your workflow they belong to: init and add install components; info, list, and search help you explore what is available; diff, migrate, update, and doctor maintain what you already have installed. build publishes your own registry and mcp is the AI agent entry point — both are summarized below, with full guides on the Registry and MCP pages in the sidebar. Run every command with npx so you always get the latest version.',
  'cli.init.title': 'init',
  'cli.init.body':
    "Run once per project. Verifies you're in an Angular project, writes a sanring.config.json with your chosen component path, generates src/sanring-theme.css (the --sanring-* design tokens every component reads — skipped by default if it already exists, to protect your customizations), and installs the base peer dependencies (clsx, tailwind-merge).",
  'cli.add.title': 'add',
  'cli.add.body':
    "Copies one or more components' source files into your project and installs any missing peer dependencies. Start with button when you want the smallest first install; components with extra package requirements install those dependencies automatically. Page-level templates use the block/ prefix (for example `sanring add block/login`) and pull in the components they are built from. Pass --dry-run to preview exactly which files would be created or overwritten without touching your filesystem, or --check to validate that every registry file the install would need can actually be fetched, without writing anything. Use --diff to see the line-by-line changes against your local files before committing, or --view to print the raw registry content without writing anything.",
  'cli.remove.title': 'remove',
  'cli.remove.body':
    "Removes one or more installed components. Refuses to remove a component that another still-installed component depends on (e.g. removing badge while tag is installed) unless you pass --force. Shared files like utils.ts are never deleted automatically — if none of your remaining components need one anymore, it's reported so you can delete it by hand. Pass --dry-run to preview which tracked files would be deleted, which files would be preserved, and which components are blocked by a dependent, without deleting anything. Aliased as rm.",
  'cli.info.title': 'info',
  'cli.info.body':
    'Called without a component name, shows project context without a network call: CLI version, Angular detection, config path, theme status, and installed components. Pass a component name to see its description, the full file list it would install, and its peer dependencies — without writing anything. Both modes accept --json for CI and coding-agent use.',
  'cli.diff.title': 'diff',
  'cli.diff.body':
    "Sanring UI has no version concept — components are copied source, not npm packages — so there's no automatic way to know if your local files have drifted from the registry. diff compares your installed components and sanring-theme.css against the current registry line by line, showing what you've customized locally and what's changed upstream, so you can check before running update. Omit the component names to check everything currently installed. Pass --exit-code to exit 1 when any file differs — useful as a CI gate. Use --summary to print counts only instead of the full line-by-line diff, or --json for a machine-readable summary.",
  'cli.update.title': 'update',
  'cli.update.body':
    'Applies registry changes to installed files, one file at a time. Files you never touched since installing are updated silently; files you have customized show a diff and ask for confirmation. Omit component names to check everything installed. Use --trust for projects that predated v0.9.0 hash tracking — it treats all files with no recorded baseline as untouched so they catch up cleanly.',
  'cli.list.title': 'list',
  'cli.list.body':
    'Prints every component available in the registry, along with its peer dependencies. Pass -i / --installed to filter to only components already installed in the current project, or --outdated to compare each installed component against the current registry and show up-to-date / outdated / has-conflicts status. Both modes accept --json. Aliased as ls.',
  'cli.search.title': 'search',
  'cli.search.body':
    'Searches the registry by component name or description. Name matches are ranked above description-only matches. When run from inside an Angular project, installed components are marked with a ✔ badge. Filter results with --group <id> or --tag <tag>, or pass --json for machine-readable output.',
  'cli.doctor.title': 'doctor',
  'cli.doctor.body':
    'Checks your environment and project config for common issues: Node.js version, Angular project detection, sanring.config.json validity, theme file presence, per-file hash integrity (untouched / customized / orphaned), registry reachability, and the registry.json itself for dangling componentDeps/sharedDeps references. Use --offline to skip the network check, --json for machine-readable output, or --fix to apply safe repairs (backfilling missing hashes, cleaning up orphaned ones, migrating legacy installedVersions keys). Exits 1 when hard errors are found, making it suitable as a CI readiness gate.',
  'cli.migrate.title': 'migrate',
  'cli.migrate.body':
    'Compares each installed component\'s recorded version against the current registry\'s migration notes and prints any breaking-change steps you need to apply by hand. Omit component names to check everything installed. Pass --check to exit 1 when any migration is needed without printing the steps — useful as a CI gate before merging a registry/CLI upgrade.',
  'cli.build.title': 'build',
  'cli.build.body':
    'Generates a registry.json and the matching file layout from your own component source directory, so a team can host a private registry and point add, update, and mcp at it with --registry. Each subdirectory of --source becomes one component; peer and shared dependencies are detected from imports, and an optional registry.manifest.json adds descriptions, groups, and tags. Use --dry-run to preview or --check to validate in CI without writing anything. See the Registry page for the full format.',
  'cli.mcp.title': 'mcp',
  'cli.mcp.body':
    'Starts the MCP server over stdio for AI coding agents (Claude Code, Cursor, Windsurf). You normally do not run it by hand — add it to your agent\'s MCP config and the agent launches it. It reads the same registry as the CLI and exposes tools to search components, read their authoring specs and theme tokens, inspect a project, and run init, add, update, and remove. See the MCP page for every tool and the config snippet.',
  'cli.requirements.title': 'Requirements',
  'cli.requirements.body':
    'Run the CLI from the root of an Angular project. Before starting, make sure your project matches these versions and stylesheet requirements.',

} as const;
