---
'@sanring/cli': patch
---

Block accessibility fixes found by the new block axe tests: `block/login`'s "Remember me" label is now linked to its checkbox (it had no accessible name; clicking the label toggles it); `block/table-page`'s status filter is labelled "Filter by status" and the row-actions column header has a screen-reader "Actions" label; `block/account-menu`'s avatar is decorative inside the labelled trigger, whose label now includes the badge count (e.g. "User menu (3)").
