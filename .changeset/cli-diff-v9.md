---
"@sanring/cli": patch
---

Upgrade the `diff` dependency from 7 to 9 and drop the now-redundant `@types/diff` (diff ships its own types). Only `diffLines` is used; no user-facing API change expected.
