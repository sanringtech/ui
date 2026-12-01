export const mcpTranslations = {
  'mcp.page.description':
    'Starts an MCP server over stdio so AI coding agents — Claude Code, Cursor, Windsurf — can query and install Sanring UI components directly, without shelling out.',
  'mcp.overview.title': 'Overview',
  'mcp.overview.body':
    'The sanring mcp command starts an MCP server over stdio. It reads from the same component registry as the sanring CLI and this documentation site, and exposes tools an AI agent can call to look up authoring contracts, then plan and install components in your Angular project.',
  'mcp.tools.title': 'Tools',
  'mcp.tools.body':
    'All tool handlers validate their input at runtime and return an MCP error result — rather than throwing — when a component name is not found or a required argument is missing. Tools that take `cwd` need the absolute path of the Angular project root (the directory with angular.json).',
  'mcp.tools.group.read': 'Read — registry',
  'mcp.tools.group.inspect': 'Inspect — project, read-only',
  'mcp.tools.group.write': 'Write — runs the CLI in your project',
  'mcp.tools.safety':
    'Write tools only accept names that exist in the registry — anything starting with "-" is rejected, so an agent cannot slip CLI flags in through the name. They run the CLI non-interactively and never prompt.',
  'mcp.tool.refresh_registry':
    'reload the registry and specs cache (30 s by default) in a long-running agent session',
  'mcp.tool.list_components': 'list every installable component and block, grouped, with descriptions',
  'mcp.tool.search_components':
    'search by name, description, or alias (modal → dialog / alert-dialog), ranked by relevance',
  'mcp.tool.get_component_info':
    'files, auto-installed component dependencies, shared utilities, and peer dependencies',
  'mcp.tool.get_component_spec':
    'authoring contract: selectors, anatomy, API, accessibility, keyboard, and a canonical example. Blocks (login or block/login) return their components, files, setup code, and usage. Call this before writing templates.',
  'mcp.tool.get_theme_tokens':
    'every --sanring-* design token with its default dark and light value, plus the theme presets and which tokens each overrides',
  'mcp.tool.plan_component_install':
    'preview the files, component deps, and peer packages an install would bring in; with cwd, marks files that already exist and would be skipped',
  'mcp.tool.diff_component':
    'compare an installed component with the registry file by file, without writing anything',
  'mcp.tool.doctor_project':
    'check the Angular project, sanring.config.json, the theme file, and registry reachability and integrity',
  'mcp.tool.migration_status':
    'list installed components with a registry migration available since the recorded version',
  'mcp.tool.init_project':
    'run sanring init --yes (optional theme preset): config, theme file, theme import, and base dependencies. An existing theme file is kept.',
  'mcp.tool.add_component':
    'run sanring add --yes. Existing files are skipped, never overwritten. Call plan_component_install first.',
  'mcp.tool.update_component':
    'run sanring update. Files you never edited are updated; files you customized are skipped unless force is true. Call diff_component first.',
  'mcp.tool.remove_component':
    'run sanring remove --yes. Refuses while another installed component still depends on it.',
  'mcp.setup.title': 'Claude Code setup',
  'mcp.setup.body':
    'Add this to your project or global MCP config (e.g. .claude/mcp.json) and restart the agent.',

} as const;
