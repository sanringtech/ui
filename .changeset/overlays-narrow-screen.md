---
'@sanring/cli': patch
---

Narrow-screen sizing for overlays: `dialog` content now keeps a 1rem safe margin (`w-[calc(100%-2rem)] max-w-lg`), caps its height at `100dvh - 2rem` and scrolls internally; `sheet` panels scroll internally and top/bottom sheets are capped at the viewport height (left/right stay `w-3/4 sm:max-w-sm`); `toaster` stacks span the viewport minus margins below `sm`. Desktop (>= sm) sizing is unchanged.
