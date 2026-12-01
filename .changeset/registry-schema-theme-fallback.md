---
'@sanring/cli': patch
---

Registry and theme housekeeping:

- `theme.css` light tokens now apply when `data-theme="light"` is on `<html>` or `<body>` (or any subtree), and follow `prefers-color-scheme: light` when no `data-theme` attribute is set; `data-theme="dark"` still forces dark. The high-contrast preset follows the same rules.
- Add `registry/registry.schema.json`, the JSON Schema that `registry.json`'s `$schema` points at.
- `color-picker` is now listed in the Patterns group; registry `homepage` points at https://ui.sanring.dev.
