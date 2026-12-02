# @sanring/cli

CLI for adding [Sanring UI](https://ui.sanring.dev) components and page blocks to your Angular project. Components are copied into your project as source — you own the code. There is no runtime UI package to install or version-pin.

- `add` resolves component dependencies, peer packages, and shared utilities automatically.
- `diff` / `update` track a content hash per file: untouched files update silently, customized files are never overwritten without asking.
- `mcp` exposes the same workflow to AI coding agents (Claude Code, Cursor, Windsurf) over the Model Context Protocol.

## Quick start

```bash
npx @sanring/cli@latest init          # sanring.config.json + src/sanring-theme.css
npx @sanring/cli@latest add button    # copy a component
npx @sanring/cli@latest add block/login
```

Then import the theme once in your global stylesheet:

```css
@import './sanring-theme.css';
```

Angular CLI users can also run `ng add @sanring/cli`.

Requires Node.js >= 22.12.0, Angular >= 22, and Tailwind CSS. (Angular 22 apps themselves already need the stricter Node.js range `^22.22.3 || ^24.15.0 || ^26.0.0`.)

## Commands

| Group | Command | What it does |
| --- | --- | --- |
| Install | `init` | Create `sanring.config.json` and the theme file (`--theme <preset>`) |
| | `add <names...>` | Copy components or blocks (`block/<name>`) into your project (`--dry-run`, `--diff`, `--view`) |
| | `remove <names...>` | Remove installed components; refuses if another component depends on them |
| Explore | `list` | Browse the registry (`--installed`, `--outdated`) |
| | `search <query>` | Search by name, description, or alias (`--group`, `--tag`) |
| | `info [name]` | Preview what a component would install, or show project info |
| Maintain | `diff [names...]` | Compare local files with the registry (`--exit-code` for CI) |
| | `migrate [names...]` | Show breaking-change migration steps |
| | `update [names...]` | Apply registry changes; customized files prompt first |
| | `doctor` | Check environment and project health (`--fix` for safe repairs) |
| Publish | `build` | Generate a `registry.json` from your own component source tree (`--check` for CI) |
| Agent | `mcp` | Start the MCP server over stdio |

Every command except `build` accepts `--registry <source>`; read-only commands such as `list`, `search`, `info`, `diff`, and `doctor` support `--json`. Run `sanring <command> --help` for the full flag list.

## Components and blocks

The registry ships 50+ Angular components (forms, overlays, navigation, data display, and more) plus 8 page-level blocks:

| Block | Description |
| --- | --- |
| `dashboard-shell` | App chrome with sidebar navigation, breadcrumbs, and user menu |
| `login` | Sign-in page with email, password, remember-me, and error alert |
| `table-page` | Data table page with search, filter, row selection, and sheet editor |
| `org-chart` | Org chart with pan/zoom and a keyboard-accessible tree directory |
| `account-menu` | Account menu with avatar, settings, language, theme, and sign out |
| `app-footer` | Full-width footer with copyright and product credits |
| `notification-bell` | Unread count, notification panel, and toast on new arrivals |
| `announcement-banner` | Floating, dismissible announcement cards |

Install a block with `add block/<name>`; its component dependencies come along automatically. Browse everything at [ui.sanring.dev](https://ui.sanring.dev).

## MCP server

`sanring mcp` starts an MCP server over stdio so AI agents can discover, inspect, and install components without guessing APIs.

```json
{
  "mcpServers": {
    "sanring": {
      "command": "npx",
      "args": ["@sanring/cli@latest", "mcp"]
    }
  }
}
```

| Tool | Purpose |
| --- | --- |
| `list_components` | List all components with names and descriptions |
| `search_components` | Ranked search by name, description, or alias (e.g. modal → dialog) |
| `get_component_info` | Install details: files, dependencies, shared utilities, peer packages |
| `get_component_spec` | Selectors, anatomy, API, accessibility, and example — call before writing templates |
| `get_theme_tokens` | Design tokens with dark/light defaults and theme presets |
| `refresh_registry` | Refresh the registry cache in long-running sessions |
| `init_project` | Run `init` in a project (optional theme preset) |
| `plan_component_install` | Preview files to write or skip, without changing anything |
| `add_component` | Install a component or block; existing files are skipped, never overwritten |
| `remove_component` | Remove a component; refuses if others depend on it, keeps customized files |
| `update_component` | Pull registry changes; customized files are skipped unless `force` is set |
| `diff_component` | Read-only diff of an installed component against the registry |
| `doctor_project` | Read-only project and registry health checks |
| `migration_status` | Read-only check for migrations affecting installed components |

Pass `--registry <source>` to `mcp` to serve a custom registry. See [ui.sanring.dev/mcp](https://ui.sanring.dev/mcp) for setup guides per client.

## Theming

- Components read colors and radii from `--sanring-*` CSS custom properties defined in `sanring-theme.css` — rebrand by overriding tokens, not component source.
- Dark is the default. Set `data-theme="light"` (or `"dark"`) on `<html>`, `<body>`, or any container to scope a theme to that subtree.
- With no `data-theme` set, the theme follows the system `prefers-color-scheme`.
- Presets: `default`, `slate`, `warm`, `high-contrast` — `init --theme <preset>`.

## Responsive behavior

- `sidebar` switches to an off-canvas drawer below 768px (Tailwind `md`); the breakpoint is configurable.
- `dashboard-shell` uses that drawer on small screens, opened from the header trigger.
- `dialog`, `sheet`, and `toast` fit narrow viewports: dialogs keep a margin and scroll within the viewport height, side sheets take 3/4 of the width, and toasts span the screen minus a 1rem gutter.

## Custom registries and security

`--registry` accepts a URL, a local path, or `github:owner/repo` (optional `#ref` / `@ref`). `sanring.config.json` can also define `registries` aliases and a `defaultRegistry`.

Third-party registry content is treated as untrusted: item names must be lowercase kebab-case, file paths must be relative with no `..` segments, and every read, write, and delete is checked to stay inside the target directory. Review a third-party registry with `add --view` or `add --dry-run` before installing from it.

## Links

- Documentation: [ui.sanring.dev](https://ui.sanring.dev) · [CLI](https://ui.sanring.dev/cli) · [MCP](https://ui.sanring.dev/mcp)
- GitHub: [github.com/sanringtech/ui](https://github.com/sanringtech/ui)

## License

MIT
