# @sanring/cli

## 0.36.2

### Patch Changes

- 1e73b26: image-cropper: the crop stage is now horizontally centered inside the host. The box-mode stage was `inline-block`, so it stuck to the left edge and ignored `mx-auto`; it is now a shrink-wrapped `block w-fit mx-auto` (same size as before), and the pan-zoom stage gets `mx-auto` too. Callers no longer need `class="flex w-full justify-center"` on `<sanring-image-cropper>`; existing wrappers like that keep working.

## 0.36.1

### Patch Changes

- f3d5735: announcement-banner: cards are now sized against their containing block (`100%` instead of `100vw`) and long text wraps, so the card, Details link and dismiss button stay fully on screen at narrow widths.
- 78d9529: org-chart: Fit no longer zooms below 75% (cards stay readable on narrow canvases); an oversized chart is anchored to its top-left, and cards outside the viewport can be scrolled or keyboard-focused into view and clicked.
- bf6e80b: otp-input: typing a code one key at a time no longer drops digits when the field is clicked in the middle; the cursor and new characters now stay at or before the first empty slot.
- 559587b: pagination: the page list now wraps on narrow screens instead of overflowing its container, and select content with `matchTriggerWidth` now really matches a narrow trigger (no `min-w-32` floor) so the page-size listbox stays within the viewport.
- 5852b20: tabs: a horizontal tab list with long labels now wraps inside its container instead of widening the page on narrow screens, and the tabs grid column can shrink so panel content (such as code blocks) stays within its own container.

## 0.36.0

### Minor Changes

- cdccc4d: **Breaking:** `@sanring/cli` now requires Node.js >= 22.12.0 (previously >= 18), because its `commander` dependency was upgraded from 12 to 15, which is ESM-only and needs Node.js 22.12. `sanring doctor` now checks the full version (major.minor.patch), so Node.js 22.11.x and older are reported as errors. Angular 22 apps already need a newer Node.js (`^22.22.3 || ^24.15.0 || ^26.0.0`), so most projects are unaffected.

### Patch Changes

- b98ba78: Bump non-breaking dependencies: `@modelcontextprotocol/sdk` ^1.32.2, `@angular-devkit/schematics` ^22.3.0, `@types/node` ^26.6.11.
- f653695: Upgrade the `diff` dependency from 7 to 9 and drop the now-redundant `@types/diff` (diff ships its own types). Only `diffLines` is used; no user-facing API change expected.
- 967aca9: org-chart block: Fit no longer zooms to the minimum and pushes cards off-screen when the viewport has no size yet (hidden tab, collapsed panel). The initial fit now waits until the viewport can be measured, and a Fit you click is no longer overwritten by the delayed initial fit.

## 0.35.3

### Patch Changes

- 07d2641: Refresh the npm README: commands table, blocks, all 14 MCP tools, theming, responsive behavior, and registry path-safety notes.

## 0.35.2

### Patch Changes

- ba945ec: Block accessibility fixes found by the new block axe tests: `block/login`'s "Remember me" label is now linked to its checkbox (it had no accessible name; clicking the label toggles it); `block/table-page`'s status filter is labelled "Filter by status" and the row-actions column header has a screen-reader "Actions" label; `block/account-menu`'s avatar is decorative inside the labelled trigger, whose label now includes the badge count (e.g. "User menu (3)").
- cb428f4: Harden the CLI against path traversal from third-party registries (`--registry <url|path>`, `github:owner/repo`). Registry validation now rejects component, block and shared names outside lowercase kebab-case (`[a-z0-9-]`), and file entries / `shared.file` that are absolute, contain `..` segments, backslashes or NUL bytes. As defense in depth, every place that reads, writes or deletes project files (`add`, `update`, `diff`, `remove`, the MCP server) and local registry reads now check that the resolved path stays inside the intended directory.
- 96f258a: `block/dashboard-shell` is responsive: below 768px the sidebar becomes the off-canvas drawer opened from the header trigger (nav clicks close it), the content area spans the full width with tighter padding, and the header no longer overflows horizontally.
- e481393: MCP server covers the install/maintain surface:

  - New tools: `init_project` (runs `sanring init --yes`, optional theme preset), `remove_component` (`sanring remove --yes`), `update_component` (`sanring update`; customized files are skipped unless `force: true`), and read-only `get_theme_tokens` (every `--sanring-*` token with dark/light defaults plus theme presets).
  - Tools that spawn the CLI (including `add_component`) now validate `name` against the registry and reject anything starting with `-`, so flags cannot be injected through the name.
  - `registry/specs.json` now includes block specs (title, description, component deps, files, usage), and `get_component_spec` accepts block names (`login` or `block/login`).

- 91eebcb: Narrow-screen sizing for overlays: `dialog` content now keeps a 1rem safe margin (`w-[calc(100%-2rem)] max-w-lg`), caps its height at `100dvh - 2rem` and scrolls internally; `sheet` panels scroll internally and top/bottom sheets are capped at the viewport height (left/right stay `w-3/4 sm:max-w-sm`); `toaster` stacks span the viewport minus margins below `sm`. Desktop (>= sm) sizing is unchanged.
- 224f09d: Registry and theme housekeeping:

  - `theme.css` light tokens now apply when `data-theme="light"` is on `<html>` or `<body>` (or any subtree), and follow `prefers-color-scheme: light` when no `data-theme` attribute is set; `data-theme="dark"` still forces dark. The high-contrast preset follows the same rules.
  - Add `registry/registry.schema.json`, the JSON Schema that `registry.json`'s `$schema` points at.
  - `color-picker` is now listed in the Patterns group; registry `homepage` points at https://ui.sanring.dev.

- c6118b8: `sidebar` gets a mobile mode: below `mobileBreakpoint` (default 768px, Tailwind `md`) the sidebar renders as a modal off-canvas drawer built on `sheet` (backdrop, Escape / backdrop-click to close, focus trap + focus restore, body scroll lock). `sanringSidebarTrigger` toggles the drawer on mobile. New additive inputs `mobile: 'drawer' | 'none'` and `mobileBreakpoint` on `sanring-sidebar-provider` / `sanring-sidebar` (plus `mobileClass` and `mobileCloseAriaLabel` on `sanring-sidebar`); the sidebar context exposes `isMobile`, `openMobile` and `setOpenMobile`. Viewport detection uses `matchMedia` and is SSR-safe (server output stays the desktop layout). Desktop behavior is unchanged. `sidebar` now depends on `sheet`.

## 0.35.1

### Patch Changes

- a2069f4: `block/announcement-banner`: the cards now use the theme surface, border and text colors (with an info-blue left edge and icon), so they follow light and dark mode. Before, they were always dark (`--sanring-info-90`) and looked wrong in light mode.

## 0.35.0

### Minor Changes

- 32d525f: Notification blocks for sanring-notify:

  - `block/announcement-banner` is now small cards floating in a corner (`position: fixed`, default bottom-left, new `position` input), so it never changes the app's layout. `dismissible` now defaults to `true`. New `linkClicked` output (`{ item, event }`): call `event.preventDefault()` and navigate with the router to avoid a full page reload for in-app links.
  - `block/notification-bell` shows a toast ("你有 N 則新通知" with a "查看" button that opens the panel) when `unreadCount` goes up between polls, using the app's `ToastService` if it provides one. `unreadCount` now accepts `null` (the default) for "not loaded yet"; pass `null` rather than `0` until the first poll returns, or the first count shows a toast. Turn it off with `[toastOnNew]="false"`. New labels `newNotifications` and `view`; the block now depends on `toast`.

## 0.34.0

### Minor Changes

- 5b75ed5: Add two Sanring family notification blocks for sanring-notify: `block/notification-bell` (bell with unread count, a panel with the list, mark all as read, and loading / empty / error-with-retry states; the app fetches and turns notifications into text) and `block/announcement-banner` (full-width bars above the shell for active banners, optional link and dismiss).

## 0.33.0

### Minor Changes

- d26d372: `image-cropper` gains `mode="pan-zoom"`: the crop frame stays fixed and the user drags the image (mouse or one finger) and zooms it (wheel, trackpad or two-finger pinch, `+` / `−`, or the new `sanring-image-cropper-zoom` slider), the usual avatar flow on desktop and phones. The image always covers the frame, zoom runs from 1 (whole image fits) to `maxZoom` (default 4), and `zoom()` / `setZoom()` expose it. `export()`, `crop`, preview, and format picker work unchanged; the default `mode="box"` behaves as before. `instructions` now defaults to text that matches the mode.

## 0.32.0

### Minor Changes

- 5818c96: Add `image-cropper` with a draggable, resizable crop box, a live preview, and a PNG / JPEG / WebP output picker; `export()` returns a `File` with no extra dependencies.

## 0.31.0

### Minor Changes

- 2f41511: Add two Sanring family shell blocks: `block/account-menu` (name, email, avatar, and a menu with personal settings, account security, my systems, language, theme, and sign out; presentational, the app wires its own sign-in state) and `block/app-footer` (`© {year} {owner} · {product} · Powered by sanring-tech`, year always current).

## 0.30.5

### Patch Changes

- 526b3f9: Fix `context-menu` still closing right after it opens on macOS. The menu opens under the pointer, so the release of the opening right-click usually lands on the menu and the browser sends `auxclick` to `<body>`, which 0.30.4 did not cover. The menu now ignores the release of the right-click that opened it, wherever it lands.
- 8809064: `context-menu` and `dropdown-menu` items now size projected icons to `size-4`, keep them from shrinking, and ignore pointer events on them, so `<svg lucideCopy></svg>` needs no classes. An explicit `size-*` class on the icon still wins; icons follow the item color (destructive items turn them red) and fade with disabled items.

## 0.30.4

### Patch Changes

- 053978f: Fix `context-menu` closing right after it opens on macOS. macOS fires `contextmenu` on mousedown, so releasing the same right-click sent `auxclick` to the trigger, which the overlay treated as a click outside. A secondary-button event on the trigger no longer closes the menu; left clicks outside, right clicks elsewhere, and Escape still close it.

## 0.30.3

### Patch Changes

- 398c4a3: Fix `dropdown-menu` with server-side rendering: hydration failed with NG0500 because the menu content was moved into the CDK overlay on the server too. The content now moves into the overlay only in the browser, after hydration. `rich-text-editor`'s heading menu no longer needs `ngSkipHydration`.
- 311b81f: Keep `otp-input` focused on iOS Safari and Chrome: the hidden field now receives the tap, and slot `pointerdown` no longer calls `preventDefault()`.
- 91d67df: - `table`: `sanring-table-container` becomes keyboard-focusable (`tabindex="0"` with a focus ring) while its content overflows, so keyboard users can scroll wide tables. Tables that fit are unchanged.
  - `pagination`: `sanring-paginator` wraps onto two lines when space runs out, instead of squeezing the range label.
  - `block/org-chart`: card avatars are marked decorative (`aria-hidden`), since the card button already names the person.

## 0.30.2

### Patch Changes

- 995b287: Fix `select` inside a `dialog`, `alert-dialog` or `sheet`: the options showed but could not be clicked, because the dialog sits in the browser's top layer and the listbox did not. The listbox now uses the same popover overlay as the other overlay components, so it opens above dialogs.

## 0.30.1

### Patch Changes

- 928be2f: Fix `rich-text-editor` vertical toolbar navigation: ArrowDown / ArrowUp on the heading menu opened its menu instead of moving to the next or previous button. The toolbar now handles its navigation keys before its items do.

## 0.30.0

### Minor Changes

- 9d816a4: Add `rich-text-editor`: a Tiptap-based editor with ControlValueAccessor (HTML value, `''` when empty) and sanring-field integration. Composable parts: toolbar with roving focus, toggle/action buttons, heading menu, and character count. Supports `placeholder`, `readonly`, `disabled`, and `maxCharacters` (form values over the limit are shown in full, never trimmed). Tiptap loads with dynamic `import()` so it stays out of the initial bundle; `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, and `@tiptap/extensions` are installed as peer dependencies (MIT).

## 0.29.0

### Minor Changes

- a1a41c8: Add `block/org-chart`: elkjs worker layout, pan/zoom canvas, and a tree directory for keyboard access. Dual managers and dotted-line reporting are supported; `elkjs` is installed as a peer dependency (EPL-2.0).

## 0.28.1

### Patch Changes

- 68f6b97: Fix two registry items that failed to compile after install: `context-menu` imported `../../shared/menu-navigation` instead of `../shared/menu-navigation`, and `block/table-page` left out the required `value` on its row "Delete" menu item.

## 0.28.0

### Minor Changes

- d579d02: Add `color-picker` for hex, rgb, and hsl with a swatch trigger, native color input, alpha, optional presets, and Angular forms.

## 0.27.0

### Minor Changes

- 2796511: Add `sortable` for pointer and keyboard reordering. Timeline separators now draw the rail and default marker. MCP adds `get_component_spec` so agents get authoring contracts instead of inventing APIs.

## 0.26.0

### Minor Changes

- b426dbc: Add `sortable` for pointer and keyboard reordering. Timeline separators now draw the rail and default marker. MCP adds `get_component_spec` so agents get authoring contracts instead of inventing APIs.

## 0.25.2

### Patch Changes

- 0a4e763: Avatar badge accepts `count` (hidden at 0, capped at 99+) and `top`/`bottom` placement. Tabs docs add a Badge composition recipe for unread counts.

## 0.25.1

### Patch Changes

- 7b17eb9: Keep input/textarea/combobox counts inside the field on the right, add combobox chip wrap/ellipsis, and let dialog headers use a different background from the body.
- Smooth the floating field label transition with scale instead of font-size swaps, and keep the notch gradient in both floated states.
- a203334: Align sibling APIs on existing primitives: sheet close/header, radio size, a real dropdown submenu, popover side and aria fallback, transfer root disabled, and table sticky backgrounds.

## 0.25.0

### Minor Changes

- ea44555: Add a `blocks` registry category so `sanring add block/login` can install page-level templates, and accept `github:owner/repo` as a registry source.

### Patch Changes

- ea44555: Let dialog headers opt into start/center alignment, and project textareas into the field control slot so character-count descriptions sit below the control.

## 0.24.1

### Patch Changes

- ce4373c: Improve the installed Button component's destructive variant contrast for WCAG AA readability.
- 4882a5b: Install the Angular CDK dependency required by the shared utilities bundled with registry components.

## 0.24.0

### Minor Changes

- 4076c74: `build`/`list --outdated` gain `--json` output. A new registry-integrity module (dangling `componentDeps`/`sharedDeps`/group references, unparseable peer versions, optional file-fetchability) is now shared across `doctor`, `build`, and the MCP `doctor_project` tool. `fetchRegistry`/`fetchFile` now throw a typed `RegistryFetchError` instead of calling `process.exit` directly — this also fixes `doctor`'s dead "Unreachable" catch block and 6 of 7 MCP tool handlers that had no `try`/`catch` around `getRegistry()` (a single failed fetch could previously kill the whole long-running MCP server). Also fixes a flaky-test root cause where `sync-registry.mjs`'s rm-then-async-copy raced with `mcp.e2e.test.ts`'s `npm run build`.

### Patch Changes

- 4076c74: `remove` now distinguishes unknown targets (hard exit 1, matching `diff`/`update`) from known-but-not-installed ones (soft skip), instead of silently exiting 0 whenever any target succeeded. Fixes a crash in `info`'s `alias:component` lookup, surfaced by newly added test coverage for `info`/`migrate`/`search`.

## 0.23.3

### Patch Changes

- Full-library headless-quality audit (`/audit-sweep`) across all 52 `packages/ui`/`registry` components — found and fixed real behavior, SSR, and accessibility bugs (not registry-parity drift; both sides had the same issue):

  - **button**: `sanringBtn` on a hrefless `<a>` had no `tabindex` or keyboard handler outside the disabled state — completely unreachable by keyboard
  - **context-menu**: trigger zone had no `tabindex`, so Shift+F10/the Menu key (which browsers turn into a native `contextmenu` event) could never reach it
  - **sidebar**: `sanringSidebarTrigger`'s selector wasn't restricted to `<button>` the way its sibling `sanringSidebarRail` is, so applying it to a non-interactive element silently produced a keyboard-inaccessible trigger
  - **sheet**: `document.activeElement`/`document.body.children` were read unguarded inside an effect, crashing on the server if a sheet renders initially open
  - **hover-card**: trigger was missing `aria-expanded`
  - **navigation-menu**: content panel's `role="region"` had no `aria-label`/`aria-labelledby`, so it wasn't exposed as a landmark
  - **transfer**: root element had no `class` input, so consumers couldn't style or override it
  - **input**, **textarea**: `id` was silently overwritten every change-detection cycle by the component's own host binding, discarding any `id` a consumer wrote in the template
  - **link**: the `disabled:` Tailwind variant never matches `<a>` (native `:disabled` only applies to form controls) and there was no `aria-disabled`/`tabindex`/click-guard mechanism at all, so a "disabled" link did nothing
  - **file-upload**: the remove button and the trigger directive didn't reflect the upload's disabled state
  - **select**: had no plain `disabled` input, only CVA `setDisabledState()` — unusable outside Reactive/Template-driven Forms
  - **calendar**, **date-picker**: host `role="radiogroup"` illegally wrapped `role="grid"`/`role="row"`/`role="gridcell"` children — moved to `role="group"` with `aria-required` applied per-`gridcell` instead

- Fixed a crash in `sanring search --json` — it threw a `ReferenceError` whenever the search returned at least one result, because a variable was read before its `let` declaration executed. Found via a full-library CLI completeness audit; `search.ts` was one of only three commands with no test coverage, which is why this had gone unnoticed.

## 0.23.2

### Patch Changes

- Tier 2 component audit (`/audit-component`) — registry/packages-ui parity fixes and design-token drift across ~20 components, mostly regressions introduced by the P14 `SanringCvaBase` registry refactor that never got synced back:

  - **switch**: registry was missing `ariaLabel`/`ariaLabelledBy`/`checkedChange` (dropped during the P14 refactor)
  - **checkbox**, **radio**: registry `aria-required` only checked the bare `required()` input, missing the `Validators.required`-based `fieldRequired` case
  - **collapsible**: registry `index.ts` was missing the `SANRING_COLLAPSIBLE_IMPORTS` convenience export used by the docs' own install examples — `sanring add collapsible` then following the docs would fail to compile
  - **accordion**: same missing-export bug as collapsible, plus the same drift found and fixed in **alert-dialog**, **alert**, **avatar**, **card**, **dialog**, **radio**, **scroll-area**, **tabs**, **toast**, **tooltip**
  - **pagination**: the page-size select trigger button had no accessible name — a directive `ariaLabel` input silently overrode the component's own `aria-label` binding
  - **scroll-area**: keyboard users couldn't scroll overflowing content — added `tabindex="0"` + focus-visible ring (WCAG 2.1.1)
  - **field**: error-message/label text and the `input`/`textarea` error-state border/ring used hardcoded `red-*` classes instead of `--sanring-error-*` tokens; `SanringFieldComponent` was missing a `class` input
  - **badge**, **switch**, **toast**, **stepper**, **file-upload**, **otp-input**, **checkbox**, **radio**, **calendar**, **date-picker**: assorted hardcoded `red-*`/`emerald-*`/`yellow-*`/`blue-*`/`border-primary`/`text-primary` colors replaced with the project's actual `--sanring-*` design tokens (several only defined in the docs site's own stylesheet, so components installed via the CLI never had them applied)
  - **tabs**: registry `tabs-content` had a structural difference from `packages/ui` (missing `value` input), plus `rounded-lg`/`rounded-md` token drift
  - **stepper**: focus ring used an undefined `--sanring-ring` token; registry `StepState` type was missing the `| (string & {})` escape hatch for custom states
  - **otp-input**: same undefined `--sanring-ring` token on the active slot border
  - **table**: registry `index.ts` was missing the `SANRING_TABLE_IMPORTS` convenience export
  - **button**: `a[sanringBtn]` without `href` was missing `role="button"`
  - **toggle**: `rounded-md` → `--sanring-radius` token

- Tier 3 component audit (`/audit-component`) — CDK Overlay / complex-keyboard components. Several high-severity registry-only regressions (registry drifted from the already-fixed `packages/ui` behavior) plus a few defects present in both:

  - **select**: registry was completely missing `FocusKeyManager` keyboard navigation (arrow keys did nothing) and `FocusableOption` on `select-item` — despite `registry.json` describing the component as having keyboard navigation
  - **sheet**: registry predated the `0bbb1e8` fix — panel wasn't portalled into a CDK overlay (`position: fixed` could get hijacked by an ancestor's `transform`/`filter`), closing didn't restore focus to the trigger, and background content wasn't marked `aria-hidden` while open
  - **carousel**: registry initialized Embla outside `afterNextRender()`, crashing on the server — the same SSR bug already fixed in `packages/ui`
  - **file-upload**: registry's `id` was a plain string instead of an `input()` like `packages/ui`; also fixed an unreliable `bg-[var(--sanring-active)]/30` opacity modifier and a `rounded-lg` token-drift
  - **popover**, **select**: focus never moved into the panel on open, nor back to the trigger on close/Escape
  - **context-menu**, **navigation-menu** (submenus): keyboard-opening a submenu didn't move focus into it, requiring an extra keypress to start navigating
  - **navigation-menu**: a directive `[attr.tabindex]` binding unconditionally overwrote the consumer's manually-set `tabindex="0"` on submenu links, breaking arrow-key navigation between items entirely
  - **command**: `command-group` heading text wasn't linked via `aria-labelledby` to its `role="group"` container
  - **dialog**, **alert-dialog**: `rounded-lg`/`rounded-sm` design-token drift in the registry stylesheet
  - **tree**: `TreeKeyManager` was created but never destroyed, leaking a subscription on repeated mount/unmount
  - **combobox**: `role="listbox"` was missing `aria-multiselectable="true"` in multi-select mode; opening the popup-trigger variant didn't auto-focus the search input; `disabled`/`required`/`multiple` inputs lacked `booleanAttribute` transforms
  - **sidebar**: `text-[var(--sanring-muted-foreground)]` referenced a CSS variable that was never defined anywhere in `theme.css` — replaced with the actual `--sanring-muted` token
  - **tooltip**, **toast**: `rounded-md`/`rounded-lg` design-token drift

  `packages/ui` already had the correct behavior for the registry-only regressions above; this release re-syncs `registry/` so `sanring add`/`sanring update` installs match.

## 0.23.1

### Patch Changes

- Tier 1 component audit — seven registry/packages-ui bug fixes:
  - **divider**: added missing `class` and `ariaLabel` inputs; registry now matches packages/ui API
  - **skeleton**: registry CSS token corrected (`rounded-md` → `rounded-[var(--sanring-radius-sm)]`)
  - **progress**: registry `ProgressComponent` was silently dropping `ariaValueText`; added input and template binding
  - **tag**: close button had `focus-visible:outline-none` with no replacement ring (WCAG 2.4.7); added `focus-visible:ring-1`
  - **card**: registry `rounded-xl` → `rounded-[var(--sanring-radius-lg)]` to respect theme token
  - **avatar**: `AvatarImageDirective` constructed `MutationObserver` eagerly; deferred to `afterNextRender` for SSR safety
  - **alert**: registry `destructive` variant used hardcoded `red-*` Tailwind classes instead of `--sanring-error-*` tokens; base radius corrected

## 0.23.0

### Minor Changes

- `sanring build` command: scans `registry/components/` and generates `registry/registry.json` automatically, with `componentDeps`, `sharedDeps`, and `peerDependencies` resolved from import analysis. Includes `--dry-run` flag, registry integrity golden-fixture test, and `canonicalizePeerDependencies` dedup. Multi-registry support: `sanring.config.json` accepts `registries` (alias → URL) and `defaultRegistry`; `sanring add` accepts `alias:componentName` syntax.

## 0.22.0

### Minor Changes

- d73b166: `sanring.config.json` now accepts optional `registries` (alias → URL map) and `defaultRegistry` fields, so a project can point at a private/third-party registry without repeating `--registry <url>` on every command. `sanring add` accepts `alias:componentName` to install from a specific non-default registry, e.g. `sanring add myteam:button`. Both fields are opt-in — an existing config without them behaves exactly as before. `installedVersions` entries are recorded as `alias:componentName` once an alias is known; components installed before this feature keep their original key until next touched by `add`/`update`.

## 0.21.2

### Patch Changes

- c8c5861: `collapsible`: `[sanringCollapsibleContent]` hardcoded `role="region"` on its host, which silently overrode any semantic role already on that element — most notably `sanring-sidebar-menu-sub` (`role="list"`), the documented pattern for collapsible sidebar submenus. That broke the required list/listitem ARIA relationship for the submenu's items. Removed the hardcoded role: the WAI-ARIA disclosure pattern doesn't require one on the panel (`aria-labelledby` referencing the trigger is sufficient) (`packages/ui` + `registry`).

  Caught by axe-core automated accessibility checks while adding sidebar's first component test suite (`packages/ui/src/testing/axe-a11y.ts`), completing the P11 rollout to all remaining components.

- c8c5861: `date-picker`/`calendar`: the host `aria-required`/`aria-invalid`/`aria-describedby` attributes (used for Angular Forms/`sanring-field` integration) sat on a bare `<div>` (`role="generic"`), which isn't a valid ARIA role for them — axe-core's `aria-allowed-attr` rule only permits those on specific roles (combobox, gridcell, listbox, radiogroup, spinbutton, textbox, tree). Added `role="radiogroup"` to both hosts (also the closest semantic fit: picking exactly one date from a set of cells). `date-picker`'s grid cells were a flat list without `role="row"` grouping, which the ARIA grid pattern requires; added row chunking (mirroring `calendar`, which already had it) via a `display:contents` wrapper that doesn't affect the CSS Grid layout (`packages/ui` + `registry`).

  Caught by axe-core automated accessibility checks while completing the P11 rollout to all remaining components.

- c8c5861: `navigation-menu`: the submenu trigger (`sanring-navigation-menu-sub-trigger`) carried `role="menuitem"`, which ARIA requires to be contained by a `role="menu"`/`"menubar"` ancestor — but it sits directly inside `sanring-navigation-menu-content` (`role="region"`), never a menu. Changed to `role="button"` (`packages/ui` + `registry`), matching how the top-level trigger already uses plain `aria-haspopup`/`aria-expanded` semantics instead of menu roles. Also dropped the same invalid `role="menuitem"` from the docs' submenu example content links, which had the identical bug.

  Caught by axe-core automated accessibility checks in the component test suite (`packages/ui/src/testing/axe-a11y.ts`), continuing the P11 rollout past the initial 13 components.

## 0.21.1

### Patch Changes

- ab61a84: `select`: the trigger button (`role="combobox"`) had no way to receive an accessible name other than an associated `<label>` — visible placeholder/value text doesn't count as a name for that role the way it would for a plain button, and nothing in the component or docs exposed an alternative. Added `ariaLabel`/`ariaLabelledBy` inputs to `[sanringSelectTrigger]`.

  `context-menu`: the trigger element (an arbitrary `<div>`) carried `aria-haspopup`/`aria-expanded`, which are only valid ARIA on an element whose role permits them — a bare div doesn't. Added `role="button"` to `[sanringContextMenuTrigger]`.

  Both were caught by axe-core automated accessibility checks newly added to the component test suite (`packages/ui/src/testing/axe-a11y.ts`), rolled out to the highest-risk interactive/overlay components.

## 0.21.0

### Minor Changes

- f857618: `ng add @sanring/cli` now works as an alternative to `npx @sanring/cli@latest init` — it installs the CLI as a dev dependency and runs the same init flow (component path prompt, theme stylesheet, base dependency install). Options match `init`: `--path`, `--skip-confirmation`, `--force`, `--registry`.
- 839df54: `sanring init` now accepts `--theme <preset>` to start from a named color preset instead of hand-editing tokens afterwards: `default` (unchanged), `slate` (muted blue-gray accent), `warm` (amber accent, larger radius), and `high-contrast` (near-black/white surfaces, square corners). The preset is appended after the base `theme.css`, so `src/sanring-theme.css` stays a single plain CSS file you can keep editing by hand.

## 0.20.0

### Minor Changes

- 8c6af5c: New `sanring mcp` command: starts an MCP server over stdio so AI coding agents (Claude Code, Cursor, Windsurf) can query and install components directly, without shelling out. Exposes five tools — `list_components`, `search_components`, `get_component_info`, `plan_component_install` (dry-run preview), and `add_component`.

## 0.19.0

### Minor Changes

- 2778bcb: New `navigation-menu` component: horizontal or vertical top-level navigation with trigger-opened content panels and `link`/`label`/`description`/`separator` primitives. Clicking outside an open panel closes it — this is always-on behavior, not an opt-in prop.

  Also ships `sanring-navigation-menu-viewport`, a shared panel — one fixed size, centered under the trigger group — for bars where you want a single consistent panel instead of a differently sized one per trigger, and `sanring-navigation-menu-sub` submenu flyouts positioned with CDK Overlay (viewport collision fallback, hover-intent, keyboard navigation).

### Patch Changes

- 2778bcb: `sidebar`: `SidebarProviderComponent` had no `host` styling, so the browser rendered it `display: inline` by default. Inside a flex/grid layout that broke the width it was supposed to pass through to its child, throwing off the sidebar/main-content ratio in any app shell wrapping the provider. Fixed with `display: contents`.

  `dialog`: `DialogFooterComponent` only applied `space-x-2` at the `sm:` breakpoint, so stacked buttons on mobile (`flex-col-reverse`) had no gap between them. Added `gap-2` (cancelled back out to `sm:gap-0` where `space-x-2` takes over).

  `otp-input`: slots could get compressed or overflow their container on narrow viewports. Host now caps at `max-w-full overflow-x-auto`; each slot is `shrink-0` so it keeps its configured size instead of being squeezed.

## 0.17.2

### Patch Changes

- 27be1c0: Update component peer dependency handling so `sanring add` also prompts to install peer dependencies when the consumer project has a different version spec, keeping copied components aligned with the registry metadata.

## 0.17.1

### Patch Changes

- `calendar` and `date-picker`'s `peerDependencies` now point at `@sanring/date-picker-core` instead of `@sanring/date-picker` — the upstream project renamed its headless engine package and reassigned `@sanring/date-picker` to an unrelated composed-widget package.
- `otp-input` no longer inserts a typed digit twice on mobile devices — the browser can ignore `keydown`'s `preventDefault()` on virtual keyboards, so the manual keydown update and the browser's own `input` event were both applying the same keystroke.

## 0.17.0

### Minor Changes

- New `otp-input` component: a one-time password input with individual character slots, keyboard navigation, and paste support. Install with `sanring add otp-input`.
- `transfer` gains a select-all control and a selected-item count display in each panel header, and fixes a click handler bug on list items.

## 0.16.0

### Minor Changes

- `transfer` restyled to match the design system's tokens (border/surface/radius/hover), and gained `mode="one-way"` (read-only target panel), per-panel search via `setQuery()`, and per-panel pagination via `pageSize`/`nextPage()`/`previousPage()`.

## 0.15.0

### Minor Changes

- New `transfer` component: a dual-list shuttle for moving items between two panes (e.g. assigning permissions), composed from the existing `checkbox` component. Install with `sanring add transfer`.

## 0.14.0

### Minor Changes

- New `context-menu` component: a right-click menu positioned at the pointer via `@angular/cdk/overlay`, with checkbox items, radio groups, and nested submenus that open on hover with viewport-aware flipping. Install with `sanring add context-menu`.

## 0.13.1

### Patch Changes

- `calendar`'s month/year jump popover selects now show a chevron-down indicator and use consistent padding/spacing, making it visually clearer that they're dropdowns.

## 0.13.0

### Minor Changes

- `switch`'s thumb now accepts projected icons via two named slots — `[sanringSwitchIconChecked]` and `[sanringSwitchIconUnchecked]` — that toggle automatically with the switch's checked state (e.g. a sun/moon icon riding the thumb of a theme toggle). Omitting them is fully backward compatible.

## 0.12.0

### Minor Changes

- `calendar` gains an `orientation` input (`'horizontal' | 'vertical'`) controlling how multiple months (`monthsToDisplay > 1`) are laid out — purely presentational, the underlying engine's month-grid order is untouched.

  Fixes two bugs in the month/year jump popover added last release:
  - The jump `<select>`s' native `[value]` binding raced against their `@for`-rendered `<option>`s, so on open they always showed the first option (e.g. "January" / the earliest year) instead of the month/year currently being viewed. Fixed by binding `[selected]` on each `<option>` directly.
  - The two selects were left-aligned with dead space in the popover; they now share the row evenly (`flex-1`) with centered text.

## 0.11.0

### Minor Changes

- 87a49eb: `calendar`'s header label is now clickable, opening a popover with month/year `<select>` jump controls (±100/50 years from today) instead of only stepping one month at a time. `calendar`'s registry entry now declares `popover` as a `componentDep`, so `sanring add date-picker`/`sanring add calendar` also installs it.

  Fixes two bugs surfaced by that feature:
  - `popover`: `triggerOrigin` is now a signal instead of a plain property. A trigger nested inside an `OnPush` child component (like the calendar header's label button) gets assigned after the popover content's first change-detection pass, so a plain property read stayed `undefined` forever — the overlay never positioned correctly.
  - `tree`: `TreeNodeComponent` implements the no-op `makeFocusable()` the CDK `TreeKeyManager` requires to set the initial roving tab stop, fixing keyboard navigation.

### Patch Changes

- 87a49eb: Internal performance work, no behavior change: `add`/`diff`/`update`/`info`/`remove` now look up components and shared entries through a `createRegistryIndex` map instead of repeated `Array.find`/`.map` scans over the registry, and component/shared file fetches in `add`/`diff`/`update` run through a bounded concurrent worker pool instead of one `await` at a time — noticeable on multi-file components and custom remote registries.
- 87a49eb: Fix `add`/`init` installing peer dependencies via `spawnSync(..., { shell: true })` on a command string split on spaces — a custom `--registry` could supply a package name/version containing shell metacharacters that would be interpreted by the shell. Both commands now build `{ bin, args }` directly and run with `shell: false`.

  `add --shared-path` is now saved to `sanring.config.json`. Previously only the initial install respected it; `diff`/`update`/`remove` always assumed shared utilities lived at `<componentPath>/shared`, so projects using a custom shared path saw drift on every subsequent command.

  `fetchRegistry` now validates the parsed JSON shape (local bundle, `--registry <path>`, and remote fetch) and reports which field is malformed, instead of letting a bad registry fail later inside an unrelated command with a confusing error.

## 0.10.0

### Minor Changes

- 9b04366: `sanring doctor`: new command that checks your environment and project config for common issues. Reports Node.js version, Angular project detection, sanring.config.json validity, theme file presence, per-file hash integrity (untouched / customized / orphaned), and registry reachability. Use `--offline` to skip the network check. Exits with code 1 when hard errors are found so CI pipelines can gate on it.
- b2c1d79: `sanring info` (no argument) now shows project context: CLI version, Angular detection, config path, theme file status, and the full list of installed components. Accepts `--json` for machine-readable output suitable for CI pipelines and coding agents.

  `sanring info <component>` retains its existing behavior (files, peer deps, install status) and also gains `--json` output.

- 9a9b5cf: New `sanring search <query>` command. Searches component names and descriptions (name matches ranked first), highlights the matched substring, and shows a ✔ badge next to already-installed components when run inside an Angular project.

### Patch Changes

- ddc522a: `update` now installs files that were added to a registry component after the user's last `add` — previously these were silently skipped, leaving the component incomplete even after a successful update. `diff` also now surfaces these missing files as "new in registry" so users know to run `sanring update` to pick them up.
- 774f3f7: `sanring update --trust`: users who installed components before v0.9.0 have no recorded hash baseline. Without `--trust` every changed file would show as a conflict even if it was never customised. `--trust` promotes those no-baseline conflicts to silent auto-updates, letting pre-0.9.0 projects catch up cleanly in one pass. A note in the output shows how many files were trusted so the user can audit the assumption afterwards.

## 0.9.2

### Patch Changes

- ce1f66e: Refresh the README (shown on the npm package page): the `diff`/`update` command docs described the old "just prints every diff" behavior instead of the current safe-to-update vs needs-review distinction, and there was no summary of the CLI's current standout features up top.

## 0.9.1

### Patch Changes

- fe5fad8: `diff` now labels each changed file as "safe to update" (registry moved on, you never touched the file) or "needs review" (you customized it), reusing the same baseline-hash comparison `update` uses, and its summary line points you at `sanring update` to apply the safe ones.

## 0.9.0

### Minor Changes

- 6685a1d: `update` now tells apart files you never touched since installing from ones you customized. Untouched files (registry moved on, your copy still matches what `add`/`update` last wrote) apply silently — only files that actually diverged from that baseline show a diff and ask for confirmation. `add` and `init` now record each file's content hash in `sanring.config.json` to make this possible.

## 0.8.0

### Minor Changes

- acfa713: Add three new commands:

  - `sanring info <component>` — shows a component's description, full file list (including auto-added dependencies), and peer dependencies without installing anything.
  - `sanring remove <components...>` (alias `rm`) — removes installed components. Refuses to remove one that another still-installed component depends on unless `--force` is passed; reports shared files that may no longer be needed instead of deleting them automatically.
  - `sanring update [components...]` — walks installed files that differ from the registry and prompts to apply each change, instead of only reporting drift like `diff` does.

## 0.7.1

### Patch Changes

- fdc764f: `sanring --help` now prints a "Quick start" block with the actual init/add command sequence and a note that no npm install is needed, instead of leaving first-time users to find that in the README.

## 0.7.0

### Minor Changes

- e620e62: Add 10 components that were documented on the docs site but missing from the CLI registry: carousel, combobox, command, dropdown-menu, hover-card, pagination, resizable, select, table, and tree. `npx @sanring/cli add <name>` now works for all of them. Also adds two new shared helpers (`collection-controller`, `collection-state`) used by combobox and command.

### Patch Changes

- 3271557: Fix `sanring --version` reporting a hardcoded `0.0.1` instead of the package's actual version. Fix `scrollArea` being registered under the wrong name — `npx @sanring/cli add scroll-area` (matching its docs page and every other kebab-case component name) now works; it previously only responded to `scrollArea`.

## 0.6.1

### Patch Changes

- d97444e: Fix `sanring add field` and `sanring add input`, both of which produced broken installs. `field`'s registry entry only listed `field/index.ts`, but that file re-exports from 4 other source files that were never shipped — `registry/components/field/` itself was missing everything but an empty `index.ts`. Separately, `input`'s shipped `input.directive.ts` was a stale pre-Field-integration version with no `SanringFieldControl` implementation, ARIA wiring, or Angular Forms validation state, and its registry entry didn't declare `field` as a `componentDeps` even though it imports from it.

  `field` now ships its full source (`field.component.ts`, `field.type.ts`, `label.directive.ts`, `description.directive.ts`, `error-message.component.ts`) and both entries declare the `@angular/forms` peer dependency they actually need. `input` now installs `field` automatically, matching the current `@sanring/ui` implementation.

## 0.6.0

### Minor Changes

- 205c89d: `init` now writes `src/sanring-theme.css` — the full set of `--sanring-*` design tokens every component reads (color scales, semantic colors, radius, progress/badge tokens). Previously these variables only existed inside the docs app itself, so a fresh `sanring init` + `sanring add` produced components with no visible styling. Existing files are left alone by default (protects any brand-color edits); pass `-f/--force` to reset to the shipped defaults. Also adds the `--sanring-primary`/`--sanring-primary-fg` alias needed for Radio and Checkbox's Tailwind-bridged `bg-primary`/`text-primary`/`border-primary` utilities to resolve.

  New `sanring diff [components...]` command. Sanring UI has no version concept — components are copied source, not npm packages — so there was previously no way to know if a local file had drifted from the registry before `add --force` overwrote it. `diff` compares installed components and `sanring-theme.css` against the current registry line by line, printing what's been customized locally versus what changed upstream. Omit component names to check everything currently installed.

## 0.5.1

### Patch Changes

- 5641f88: Sync `registry/shared/utils.ts` with `@sanring/ui`'s `utils.ts`, adding the `uniqueId()` helper. Components with `sharedDeps: ["utils"]` were missing this function, which the in-progress Field/Input `id` generation now depends on.

## 0.5.0

### Minor Changes

- b5211cc: Registry now includes `alert-dialog`, `slider`, `stepper`, and `timeline` components.

  - `sanring add alert-dialog` — a Dialog variant requiring an explicit user choice (cannot be dismissed by backdrop or Escape). Includes `sanringAlertDialogTrigger`, `sanringAlertDialogAction`, and `sanringAlertDialogCancel` directives. Installing it also installs `dialog` as a dependency.
  - `sanring add slider` — a range control with pointer, keyboard, and ARIA slider semantics, plus Angular forms support.
  - `sanring add stepper` — a multi-step workflow built on Angular CDK Stepper, with template labels, custom icons, and solid or dashed connectors.
  - `sanring add timeline` — chronological event/process primitives with vertical and horizontal orientation.

  Also updates the `dialog` component: adds `DialogMedia` for an icon badge above the title, `sanringDialogTrigger` now accepts an optional `sanringDialogConfig` to override CDK `DialogConfig` per-trigger, and `sanringDialogClose` accepts an optional result value (`[sanringDialogClose]="result"`).

## 0.4.0

### Minor Changes

- 20c768d: Registry now includes `aspect-ratio` and `textarea` components (`sanring add aspect-ratio`, `sanring add textarea`). `@sanring/ui`'s `input` directive no longer targets `<textarea>` — use the new `sanringTextarea` directive instead when re-copying the `input` component.

## 0.3.0

### Minor Changes

- 6cc0001: `add` now accepts multiple component names (`sanring add button dialog`) and automatically installs a component's `componentDeps` (e.g. `sanring add tag` also adds `badge`), labeling auto-added components `(dependency)` in the output. Shared files and peer dependencies are deduped and installed once across the whole batch. Single-component usage is unaffected.

## 0.2.1

### Patch Changes

- 5ffb8f9: Fix `packages/cli/registry` (bundled with the published package) silently drifting from the root `registry/` source of truth. `pnpm build` now runs a `sync-registry` step that mirrors root `registry/` into the package and fails the build if `registry.json` references a file that doesn't exist, so a stale/broken registry can no longer ship unnoticed.

  Also fix the version-pinned remote registry fallback (used when the bundled registry is missing, e.g. before a first build): it referenced a `v<version>` git tag and `packages/cli/registry`, neither of which ever existed — Changesets tags releases as `<package-name>@<version>`, and `packages/cli/registry` is gitignored so it's never committed. The fallback now points at the correct tag (URL-encoded `refs/tags/@sanring/cli@<version>`) and the repo-root `registry/` directory, and was verified end-to-end against the real GitHub repo.

  Adds unit tests for package-manager detection, config read/write, and registry source-resolution priority (local path → URL → bundled registry → remote fallback).

## 0.2.0

### Minor Changes

- edee46d: Add `--dry-run` to `add`, previewing which files would be created or overwritten without writing to disk or installing dependencies.

## 0.1.0

### Minor Changes

- db4d79a: Add `init` command, auto-install peer dependencies, and spinner UX

### Patch Changes

- 1d9ef19: feat: 自動偵測 package manager（npm/pnpm/yarn/bun）
