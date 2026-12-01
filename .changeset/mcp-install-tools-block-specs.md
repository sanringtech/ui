---
'@sanring/cli': patch
---

MCP server covers the install/maintain surface:

- New tools: `init_project` (runs `sanring init --yes`, optional theme preset), `remove_component` (`sanring remove --yes`), `update_component` (`sanring update`; customized files are skipped unless `force: true`), and read-only `get_theme_tokens` (every `--sanring-*` token with dark/light defaults plus theme presets).
- Tools that spawn the CLI (including `add_component`) now validate `name` against the registry and reject anything starting with `-`, so flags cannot be injected through the name.
- `registry/specs.json` now includes block specs (title, description, component deps, files, usage), and `get_component_spec` accepts block names (`login` or `block/login`).
