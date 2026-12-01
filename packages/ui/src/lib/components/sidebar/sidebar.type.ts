export type SidebarState = 'open' | 'closed';
export type SidebarCollapsible = 'none' | 'offcanvas' | 'icon';
/**
 * Mobile behavior below `mobileBreakpoint`:
 * - `drawer` (default): render the sidebar as an off-canvas drawer overlay.
 * - `none`: keep the inline desktop layout at every viewport width.
 */
export type SidebarMobileMode = 'drawer' | 'none';
