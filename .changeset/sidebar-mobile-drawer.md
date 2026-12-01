---
'@sanring/cli': patch
---

`sidebar` gets a mobile mode: below `mobileBreakpoint` (default 768px, Tailwind `md`) the sidebar renders as a modal off-canvas drawer built on `sheet` (backdrop, Escape / backdrop-click to close, focus trap + focus restore, body scroll lock). `sanringSidebarTrigger` toggles the drawer on mobile. New additive inputs `mobile: 'drawer' | 'none'` and `mobileBreakpoint` on `sanring-sidebar-provider` / `sanring-sidebar` (plus `mobileClass` and `mobileCloseAriaLabel` on `sanring-sidebar`); the sidebar context exposes `isMobile`, `openMobile` and `setOpenMobile`. Viewport detection uses `matchMedia` and is SSR-safe (server output stays the desktop layout). Desktop behavior is unchanged. `sidebar` now depends on `sheet`.
