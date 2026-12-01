---
'@sanring/cli': patch
---

Harden the CLI against path traversal from third-party registries (`--registry <url|path>`, `github:owner/repo`). Registry validation now rejects component, block and shared names outside lowercase kebab-case (`[a-z0-9-]`), and file entries / `shared.file` that are absolute, contain `..` segments, backslashes or NUL bytes. As defense in depth, every place that reads, writes or deletes project files (`add`, `update`, `diff`, `remove`, the MCP server) and local registry reads now check that the resolved path stays inside the intended directory.
