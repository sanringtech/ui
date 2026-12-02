import type { DocsComponentId } from '../../navigation/docs-navigation';
import type { DocsBlockId } from '../blocks/blocks.catalog';

export type ComponentChangeType = 'added' | 'changed' | 'fixed';

export interface ComponentChange {
  type: ComponentChangeType;
  text: string;
  /** Component(s) this change touches. Drives the "Updated" section on the components page. */
  componentIds?: DocsComponentId[];
  /** Block(s) this change touches. Drives the "new" dot on the Blocks sidebar and the "Updated" section. */
  blockIds?: DocsBlockId[];
  /** Headline-worthy change (new component, breaking change). Shown by default; non-notable entries collapse. */
  notable?: boolean;
  /** Marks a breaking change — renders a red BREAKING badge in the changelog and is referenced by `sanring migrate`. */
  breaking?: boolean;
}

export interface CliVersionEntry {
  /** Semver string, e.g. "0.19.0" */
  version: string;
  date: string;
  changes: ComponentChange[];
}

function isPatch(version: string): boolean {
  return version.split('.')[2] !== '0';
}

/**
 * @sanring/cli release history, newest first.
 *
 * Conventions:
 * - Each entry maps to one npm release of @sanring/cli.
 * - `notable: true` marks new components or significant new CLI commands.
 * - `componentIds` tags any change affecting a specific component —
 *   used to drive the "Updated" badge on the components list.
 * - Keep each change to one sentence. Wrap identifiers in backticks.
 */
export const cliVersionChangelog: readonly CliVersionEntry[] = [
  {
    version: '0.36.0',
    date: '2026-12-02',
    changes: [
      {
        type: 'changed',
        notable: true,
        breaking: true,
        text: '`@sanring/cli` now requires Node.js >= 22.12.0 (was >= 18), and `sanring doctor` checks the full version, so Node.js 22.11.x and older fail.',
      },
      {
        type: 'changed',
        notable: true,
        breaking: true,
        text: '`commander` upgraded from 12 to 15 (ESM-only, needs Node.js 22.12); commands now reject extra positional arguments they do not accept.',
      },
    ],
  },
  {
    version: '0.35.3',
    date: '2026-12-01',
    changes: [
      {
        type: 'changed',
        text: 'npm README rewritten to cover every command, blocks, all 14 MCP tools, theming, responsive behavior and registry path safety.',
      },
      {
        type: 'changed',
        text: 'Docs site version badge now reads the `@sanring/cli` package version at build time, so it no longer lags behind npm.',
      },
    ],
  },
  {
    version: '0.35.2',
    date: '2026-12-01',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['sidebar'],
        text: '`sidebar` gets a mobile mode: below `mobileBreakpoint` (default 768px) it renders as a modal off-canvas drawer built on `sheet`, toggled by `sanringSidebarTrigger`, with new `mobile`, `mobileBreakpoint`, `mobileClass` and `mobileCloseAriaLabel` inputs and `isMobile` / `openMobile` / `setOpenMobile` on the sidebar context.',
      },
      {
        type: 'added',
        notable: true,
        text: 'MCP server adds `init_project`, `remove_component`, `update_component` and read-only `get_theme_tokens`, `get_component_spec` now accepts block names, and CLI-spawning tools validate `name` against the registry so flags cannot be injected.',
      },
      {
        type: 'changed',
        blockIds: ['dashboard-shell'],
        text: '`block/dashboard-shell` is responsive: below 768px the sidebar becomes an off-canvas drawer opened from the header trigger and the content area spans the full width.',
      },
      {
        type: 'fixed',
        componentIds: ['dialog', 'sheet', 'toast'],
        text: 'On narrow screens `dialog` keeps a 1rem margin and scrolls within `100dvh - 2rem`, `sheet` panels scroll internally and are capped at the viewport height, and `toaster` stacks span the viewport minus margins; desktop sizing is unchanged.',
      },
      {
        type: 'fixed',
        blockIds: ['login', 'table-page', 'account-menu'],
        text: 'Block accessibility fixes: the `block/login` "Remember me" label is linked to its checkbox, `block/table-page` labels its status filter and row-actions column, and the `block/account-menu` trigger label includes the badge count.',
      },
      {
        type: 'fixed',
        text: 'Third-party registries (`--registry`, `github:owner/repo`) can no longer write outside the project: names must be lowercase kebab-case, file paths may not be absolute or contain `..`, and every file read, write and delete checks that the resolved path stays inside the target directory.',
      },
      {
        type: 'fixed',
        text: '`theme.css` light tokens apply for `data-theme="light"` on `<html>`, `<body>` or any subtree and follow `prefers-color-scheme: light` when no `data-theme` is set; `data-theme="dark"` still forces dark.',
      },
    ],
  },
  {
    version: '0.35.1',
    date: '2026-11-21',
    changes: [
      {
        type: 'fixed',
        blockIds: ['announcement-banner'],
        text: '`block/announcement-banner` cards use the theme surface and text colors with an info-blue edge, so they follow light and dark mode instead of always being dark.',
      },
    ],
  },
  {
    version: '0.35.0',
    date: '2026-11-21',
    changes: [
      {
        type: 'changed',
        notable: true,
        breaking: true,
        blockIds: ['announcement-banner'],
        text: '`block/announcement-banner` is now floating cards in a corner (`position: fixed`, default bottom-left, new `position` input) instead of a full-width bar, so it never changes the app layout; `dismissible` now defaults to `true`.',
      },
      {
        type: 'added',
        blockIds: ['announcement-banner'],
        text: '`block/announcement-banner` adds `linkClicked` (`{ item, event }`): call `event.preventDefault()` and navigate with the router so in-app links do not reload the page.',
      },
      {
        type: 'added',
        notable: true,
        breaking: true,
        blockIds: ['notification-bell'],
        text: '`block/notification-bell` shows a toast with a "View" button when `unreadCount` goes up, using the app\'s `ToastService` (off with `[toastOnNew]="false"`); `unreadCount` now defaults to `null`, so pass `null` rather than `0` until the first poll returns.',
      },
    ],
  },
  {
    version: '0.34.0',
    date: '2026-11-20',
    changes: [
      {
        type: 'added',
        notable: true,
        blockIds: ['notification-bell', 'announcement-banner'],
        text: 'Add `block/notification-bell` (bell with unread count, list panel, mark all as read, loading / empty / error states) and `block/announcement-banner` for apps that use sanring-notify.',
      },
    ],
  },
  {
    version: '0.33.0',
    date: '2026-11-13',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['image-cropper'],
        text: '`image-cropper` gains `mode="pan-zoom"`: the frame stays fixed and the user drags and zooms the image (wheel, pinch, `+` / `−`, or the new `sanring-image-cropper-zoom` slider); `zoom()`, `setZoom()`, and `maxZoom` expose it, and the default `mode="box"` is unchanged.',
      },
    ],
  },
  {
    version: '0.32.0',
    date: '2026-11-10',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['image-cropper'],
        text: 'Add `image-cropper` with a draggable, resizable crop box, a live preview, and a PNG / JPEG / WebP output picker; `export()` returns a `File` and needs no extra dependencies.',
      },
    ],
  },
  {
    version: '0.30.0',
    date: '2026-10-13',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['rich-text-editor'],
        text: 'Add `rich-text-editor`, a Tiptap-based editor with forms and `sanring-field` support, a composable toolbar, heading menu, placeholder, read-only mode, and character count; Tiptap loads lazily so it stays out of the initial bundle.',
      },
    ],
  },
  {
    version: '0.29.0',
    date: '2026-10-02',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'Add `block/org-chart` with elkjs worker layout, a pan/zoom canvas, and a tree directory for keyboard access; `elkjs` is installed as a peer dependency.',
      },
    ],
  },
  {
    version: '0.28.1',
    date: '2026-10-02',
    changes: [
      {
        type: 'fixed',
        componentIds: ['context-menu'],
        text: 'Fix `context-menu` shared import path and `block/table-page` Delete menu item `value` so both compile after install.',
      },
    ],
  },
  {
    version: '0.28.0',
    date: '2026-09-27',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['color-picker'],
        text: 'Add `color-picker` for hex, rgb, and hsl with a swatch trigger, native color input, alpha, optional presets, and Angular forms.',
      },
    ],
  },
  {
    version: '0.27.0',
    date: '2026-09-27',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['sortable'],
        text: 'Add `sortable` for pointer and keyboard reordering of a single list. Cards and other content compose with `[sanringSortableItem]`.',
      },
      {
        type: 'added',
        notable: true,
        text: '`sanring mcp` adds `get_component_spec` for selectors, anatomy, API, accessibility, and a canonical example. `get_component_info` stays install metadata; `search_components` also matches aliases such as modal → dialog.',
      },
      {
        type: 'changed',
        notable: true,
        componentIds: ['timeline'],
        text: '`sanringTimelineSeparator` now draws the rail and a default marker, so items no longer need hand-rolled dots, cards, or connector spans.',
      },
      {
        type: 'changed',
        componentIds: ['sortable'],
        text: '`[sanringSortableItem]` no longer binds a host `class` string, so it can sit on the same node as `[sanringTimelineItem]`.',
      },
    ],
  },
  {
    version: '0.25.2',
    date: '2026-09-23',
    changes: [
      {
        type: 'added',
        componentIds: ['avatar'],
        text: '`[sanringAvatarBadge]` accepts `count` (hidden at 0, capped at `99+`) and `placement` `top` / `bottom`. Count defaults to top-end so it can sit with a status dot at the bottom.',
      },
      {
        type: 'changed',
        componentIds: ['tabs'],
        text: 'Docs add a Badge-inside-trigger recipe for unread counts, including an `aria-label` that names the count.',
      },
    ],
  },
  {
    version: '0.25.1',
    date: '2026-09-23',
    changes: [
      {
        type: 'added',
        componentIds: ['sheet'],
        text: '`sanring-sheet-content` renders a built-in close button (`showClose`, `closeAriaLabel`). `sanring-sheet-header` accepts `align` (`start` | `center`).',
      },
      {
        type: 'added',
        componentIds: ['radio'],
        text: '`sanring-radio-group` accepts `size` (`sm` | `md` | `lg`), matching checkbox and switch.',
      },
      {
        type: 'added',
        componentIds: ['dropdown-menu'],
        text: '`sanring-dropdown-menu-sub`, `sanring-dropdown-menu-sub-trigger`, and `sanring-dropdown-menu-sub-content` open a nested menu with Arrow Right / Arrow Left.',
      },
      {
        type: 'added',
        componentIds: ['popover'],
        text: '`sanring-popover-content` accepts four-way `side` and only sets `aria-labelledby` when a title is projected; `ariaLabel` is the fallback.',
      },
      {
        type: 'added',
        componentIds: ['transfer'],
        text: '`sanring-transfer` accepts root `disabled` and `ariaLabel` on the `role="group"` host.',
      },
      {
        type: 'changed',
        componentIds: ['table'],
        text: 'Sticky header, body, and footer cells use an opaque `--sanring-background` so scrolled text does not show through. Docs add loading skeleton and column-visibility recipes.',
      },
      {
        type: 'added',
        componentIds: ['dialog'],
        text: '`sanring-dialog-header` `class` can set a background that is not the dialog body surface.',
      },
      {
        type: 'added',
        componentIds: ['input', 'textarea'],
        text: 'Docs examples show a live character count inside the control on the right, so `sanring-error-message` can stay below.',
      },
      {
        type: 'added',
        componentIds: ['combobox'],
        text: '`sanring-combobox-chip-input` and `sanring-combobox-chips` accept `wrap`. Single-line multiple selection overflows with an ellipsis; the selected/total count sits on the right of the field.',
      },
      {
        type: 'fixed',
        componentIds: ['field'],
        text: 'Floating labels animate with `scale` instead of swapping font sizes, and keep the notch gradient in both floated states.',
      },
    ],
  },
  {
    version: '0.25.0',
    date: '2026-09-21',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'Registry gains a `blocks` category (`sanring add block/login`) and accepts `github:owner/repo` as a registry source.',
      },
      {
        type: 'added',
        componentIds: ['dialog'],
        text: '`sanring-dialog-header` accepts `align` (`start` | `center`).',
      },
      {
        type: 'changed',
        componentIds: ['field'],
        text: '`sanring-field` now projects `textarea[sanringTextarea]` into the control slot, so a character-count description renders below the textarea instead of above it.',
      },
    ],
  },
  {
    version: '0.24.1',
    date: '2026-08-23',
    changes: [
      {
        type: 'fixed',
        componentIds: ['button'],
        text: 'Installed Button `destructive` variant contrast meets WCAG AA.',
      },
      {
        type: 'fixed',
        text: 'CLI installs the Angular CDK dependency required by shared utilities bundled with registry components.',
      },
    ],
  },
  {
    version: '0.24.0',
    date: '2026-08-22',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`build` and `list --outdated` gain `--json` output.',
      },
      {
        type: 'added',
        text: 'New registry-integrity checks (dangling `componentDeps`/`sharedDeps`/group references, unparseable peer versions, optional file-fetchability) shared across `doctor`, `build`, and the MCP `doctor_project` tool.',
      },
      {
        type: 'fixed',
        text: '`fetchRegistry`/`fetchFile` now throw a typed `RegistryFetchError` instead of exiting the process directly — fixes `doctor`’s dead "Unreachable" catch block and 6 of 7 MCP tool handlers that had no `try`/`catch` around `getRegistry()`, where a single failed fetch could kill the whole long-running MCP server.',
      },
      {
        type: 'fixed',
        text: '`remove` now distinguishes unknown targets (hard exit 1, matching `diff`/`update`) from known-but-not-installed ones (soft skip), instead of silently exiting 0 whenever any target succeeded.',
      },
      {
        type: 'fixed',
        text: '`info`’s `alias:component` lookup crashed; fixed and covered by new `info`/`migrate`/`search` test suites.',
      },
      {
        type: 'fixed',
        componentIds: ['otp-input'],
        text: 'Slots now shrink to fit their container instead of triggering a horizontal scrollbar, and the hidden native input covers the full control so password managers/autofill see a properly sized target instead of a 1px hit area.',
      },
      {
        type: 'fixed',
        componentIds: ['avatar'],
        text: '`avatar-group-count`’s `disabled` now coerces to a boolean, with a matching click/keyboard guard.',
      },
      {
        type: 'fixed',
        componentIds: ['breadcrumb'],
        text: '`ariaLabel` is now localizable.',
      },
      {
        type: 'fixed',
        componentIds: ['field', 'select'],
        text: 'Consumers can now set an explicit `id`, with fallback generation preserved when omitted.',
      },
      {
        type: 'fixed',
        componentIds: ['dialog', 'alert-dialog', 'sheet'],
        text: 'Accessible name now resolves through explicit-input → config → projected-title → fallback, so a title-less alert dialog still gets an accessible name and stays consistent as a title is added or removed dynamically.',
      },
      {
        type: 'fixed',
        componentIds: ['hover-card'],
        text: 'Trigger and content are now linked via `aria-controls`/`aria-expanded`.',
      },
      {
        type: 'fixed',
        componentIds: ['sidebar'],
        text: 'Default `complementary` role with an overridable label; menu button/action now get `role="button"`, a tab stop, Enter/Space activation, a disabled guard, and ignore key-repeat.',
      },
      {
        type: 'fixed',
        componentIds: ['combobox'],
        text: 'Overridable `inputId`/`listId`; focus now returns to the trigger/input after Escape or a single-select completion, but not after an outside pointerdown close.',
      },
      {
        type: 'fixed',
        componentIds: ['date-picker'],
        text: '`ariaLabel`/`ariaLabelledBy` added; `disabled` now also accepts a plain boolean alongside the existing day-matcher API, with selection guards and ARIA state kept consistent either way.',
      },
      {
        type: 'fixed',
        componentIds: ['context-menu'],
        text: 'Only one item per menu level is now a tab stop instead of every item; Tab/Shift+Tab closes the whole menu tree and moves focus to the logical next/previous control in document order.',
      },
      {
        type: 'fixed',
        componentIds: ['transfer'],
        text: 'Each row now owns `role="checkbox"`/`aria-checked`/`aria-disabled`/roving tabindex directly instead of a row-click and a nested checkbox both trying to toggle state; panel supports ArrowUp/Down/Home/End, skipping disabled items.',
      },
      {
        type: 'fixed',
        componentIds: ['tree'],
        text: '`ariaLabel`/`ariaLabelledBy` on the root, per-node `disabled`; child lookup now builds one parent map instead of rescanning all descendants per node.',
      },
    ],
  },
  {
    version: '0.23.3',
    date: '2026-08-19',
    changes: [
      {
        type: 'fixed',
        componentIds: ['button'],
        text: '`sanringBtn` on a hrefless `<a>` had no `tabindex` or keyboard handler outside the disabled state, making it unreachable by keyboard.',
      },
      {
        type: 'fixed',
        componentIds: ['context-menu'],
        text: 'Trigger zone had no `tabindex`, so Shift+F10/the Menu key could never reach it.',
      },
      {
        type: 'fixed',
        componentIds: ['sidebar'],
        text: '`sanringSidebarTrigger`’s selector wasn’t restricted to `<button>`, so misuse on a non-interactive element silently produced a keyboard-inaccessible trigger.',
      },
      {
        type: 'fixed',
        componentIds: ['sheet'],
        text: '`document.activeElement`/`document.body.children` were read unguarded in an effect, crashing on the server if a sheet renders initially open.',
      },
      {
        type: 'fixed',
        componentIds: ['hover-card'],
        text: 'Trigger was missing `aria-expanded`.',
      },
      {
        type: 'fixed',
        componentIds: ['navigation-menu'],
        text: 'Content panel’s `role="region"` had no `aria-label`/`aria-labelledby`, so it wasn’t exposed as a landmark.',
      },
      {
        type: 'fixed',
        componentIds: ['transfer'],
        text: 'Root element had no `class` input, so consumers couldn’t style or override it.',
      },
      {
        type: 'fixed',
        componentIds: ['input', 'textarea'],
        text: '`id` was silently overwritten every change-detection cycle by the component’s own host binding, discarding any `id` a consumer wrote.',
      },
      {
        type: 'fixed',
        componentIds: ['link'],
        text: 'The `disabled:` class variant never matches `<a>`, and there was no `aria-disabled`/`tabindex`/click-guard mechanism at all — a "disabled" link did nothing.',
      },
      {
        type: 'fixed',
        componentIds: ['file-upload'],
        text: 'The remove button and the trigger directive didn’t reflect the upload’s disabled state.',
      },
      {
        type: 'fixed',
        componentIds: ['select'],
        text: 'Had no plain `disabled` input, only CVA `setDisabledState()` — unusable outside Reactive/Template-driven Forms.',
      },
      {
        type: 'fixed',
        componentIds: ['calendar', 'date-picker'],
        text: 'Host `role="radiogroup"` illegally wrapped `role="grid"`/`role="row"`/`role="gridcell"` children; moved to `role="group"` with `aria-required` applied per-cell instead.',
      },
      {
        type: 'fixed',
        text: '`sanring search --json` threw a `ReferenceError` whenever the search returned any results.',
      },
    ],
  },
  {
    version: '0.23.2',
    date: '2026-08-14',
    changes: [
      {
        type: 'fixed',
        componentIds: ['select'],
        text: 'Registry was completely missing `FocusKeyManager` keyboard navigation and `FocusableOption` on `select-item` — arrow keys did nothing after `sanring add select`.',
      },
      {
        type: 'fixed',
        componentIds: ['sheet'],
        text: 'Registry panel wasn’t portalled into a CDK overlay, didn’t restore focus to the trigger on close, and didn’t mark background content `aria-hidden` while open.',
      },
      {
        type: 'fixed',
        componentIds: ['carousel'],
        text: 'Registry initialized Embla outside `afterNextRender()`, crashing on the server (SSR).',
      },
      {
        type: 'fixed',
        componentIds: ['popover', 'select'],
        text: 'Focus never moved into the panel on open, nor back to the trigger on close/Escape.',
      },
      {
        type: 'fixed',
        componentIds: ['context-menu', 'navigation-menu'],
        text: 'Keyboard-opening a submenu didn’t move focus into it, requiring an extra keypress before you could start navigating.',
      },
      {
        type: 'fixed',
        componentIds: ['navigation-menu'],
        text: 'A directive `tabindex` binding unconditionally overwrote the consumer’s manually-set `tabindex="0"` on submenu links, breaking arrow-key navigation between items.',
      },
      {
        type: 'fixed',
        componentIds: ['command'],
        text: '`command-group` heading text wasn’t linked via `aria-labelledby` to its `role="group"` container.',
      },
      {
        type: 'fixed',
        componentIds: ['tree'],
        text: '`TreeKeyManager` was created but never destroyed, leaking a subscription on repeated mount/unmount.',
      },
      {
        type: 'fixed',
        componentIds: ['combobox'],
        text: '`role="listbox"` was missing `aria-multiselectable="true"` in multi-select mode; the popup-trigger variant didn’t auto-focus its search input on open; `disabled`/`required`/`multiple` lacked `booleanAttribute` transforms.',
      },
      {
        type: 'fixed',
        componentIds: ['file-upload'],
        text: 'Registry `id` was a plain string instead of an `input()`; also fixed an unreliable opacity modifier on the drag-over highlight.',
      },
      {
        type: 'fixed',
        componentIds: ['switch'],
        text: 'Registry was missing `ariaLabel`/`ariaLabelledBy`/`checkedChange`, dropped during an earlier registry refactor.',
      },
      {
        type: 'fixed',
        componentIds: ['checkbox', 'radio'],
        text: '`aria-required` only checked the bare `required()` input in the registry, missing the `Validators.required`-based case.',
      },
      {
        type: 'fixed',
        componentIds: [
          'collapsible',
          'accordion',
          'alert-dialog',
          'alert',
          'avatar',
          'card',
          'dialog',
          'radio',
          'scroll-area',
          'tabs',
          'toast',
          'tooltip',
        ],
        text: 'Registry `index.ts` was missing the `SANRING_*_IMPORTS` convenience export that the docs’ own install examples import — following the docs after `sanring add` would fail to compile.',
      },
      {
        type: 'fixed',
        componentIds: ['pagination'],
        text: 'The page-size select trigger button had no accessible name — a directive `ariaLabel` input silently overrode the component’s own `aria-label` binding.',
      },
      {
        type: 'fixed',
        componentIds: ['scroll-area'],
        text: 'Keyboard users couldn’t scroll overflowing content. Added `tabindex="0"` and a focus-visible ring.',
      },
      {
        type: 'fixed',
        componentIds: ['field', 'input', 'textarea'],
        text: 'Error-message/label text and the error-state border/ring used hardcoded red classes instead of design tokens; `field` was missing a `class` input.',
      },
      {
        type: 'fixed',
        componentIds: ['badge', 'switch', 'toast', 'stepper', 'file-upload', 'otp-input', 'checkbox', 'radio', 'calendar', 'date-picker'],
        text: 'Assorted hardcoded colors replaced with the project’s actual design tokens — several were only defined in the docs site’s own stylesheet, so components installed via the CLI never had them applied.',
      },
      {
        type: 'fixed',
        componentIds: ['tabs'],
        text: 'Registry `tabs-content` had a structural difference from the npm package (missing a `value` input), plus rounded-corner token drift.',
      },
      {
        type: 'fixed',
        componentIds: ['stepper'],
        text: 'Focus ring used an undefined CSS variable; registry `StepState` type was missing the escape hatch for custom state strings.',
      },
      {
        type: 'fixed',
        componentIds: ['otp-input'],
        text: 'Active slot border used the same undefined CSS variable as `stepper`’s focus ring.',
      },
      {
        type: 'fixed',
        componentIds: ['table'],
        text: 'Registry `index.ts` was missing the `SANRING_TABLE_IMPORTS` convenience export.',
      },
      {
        type: 'fixed',
        componentIds: ['button'],
        text: '`a[sanringBtn]` without `href` was missing `role="button"`.',
      },
      {
        type: 'fixed',
        componentIds: ['toggle', 'dialog', 'alert-dialog', 'tooltip', 'toast'],
        text: 'Rounded-corner classes hardcoded instead of using the project’s radius design tokens.',
      },
      {
        type: 'fixed',
        componentIds: ['sidebar'],
        text: '`text-[var(--sanring-muted-foreground)]` referenced a CSS variable that was never defined in `theme.css` — replaced with the actual token.',
      },
    ],
  },
  {
    version: '0.23.1',
    date: '2026-08-13',
    changes: [
      {
        type: 'fixed',
        componentIds: ['divider'],
        text: 'Registry was missing `class` and `ariaLabel` inputs present on the npm package.',
      },
      {
        type: 'fixed',
        componentIds: ['skeleton'],
        text: 'Registry CSS used a hardcoded radius class instead of the design token.',
      },
      {
        type: 'fixed',
        componentIds: ['progress'],
        text: 'Registry was silently dropping the `ariaValueText` input.',
      },
      {
        type: 'fixed',
        componentIds: ['tag'],
        text: 'Close button had no visible focus ring, failing WCAG 2.4.7.',
      },
      {
        type: 'fixed',
        componentIds: ['card'],
        text: 'Registry radius class didn’t respect the theme’s radius token.',
      },
      {
        type: 'fixed',
        componentIds: ['avatar'],
        text: '`AvatarImageDirective` constructed a `MutationObserver` eagerly instead of deferring to `afterNextRender`, unsafe under SSR.',
      },
      {
        type: 'fixed',
        componentIds: ['alert'],
        text: 'Registry `destructive` variant used hardcoded red classes instead of the project’s error-color tokens.',
      },
    ],
  },
  {
    version: '0.23.0',
    date: '2026-08-11',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'New `sanring build` command: scans `registry/components/` and generates `registry/registry.json` automatically, resolving `componentDeps`, `sharedDeps`, and `peerDependencies` from import analysis. Includes a `--dry-run` flag.',
      },
    ],
  },
  {
    version: '0.22.0',
    date: '2026-08-10',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`sanring.config.json` now accepts `registries` (alias → URL map) and `defaultRegistry`, so a project can point at a private/third-party registry without repeating `--registry <url>` on every command. `sanring add` accepts `alias:componentName` to install from a specific non-default registry, e.g. `sanring add myteam:button`. Both fields are opt-in — an existing config keeps working unchanged.',
      },
    ],
  },
  {
    version: '0.21.0',
    date: '2026-08-09',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`ng add @sanring/cli` now works as an alternative to `npx @sanring/cli@latest init` — installs the CLI as a dev dependency and runs the same init flow (component path prompt, theme stylesheet, base dependency install).',
      },
      {
        type: 'added',
        text: '`sanring init --theme <preset>` starts from a named color preset instead of hand-editing tokens: `slate` (muted blue-gray), `warm` (amber, larger radius), or `high-contrast` (near-black/white, square corners).',
      },
    ],
  },
  {
    version: '0.20.0',
    date: '2026-08-09',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'New `sanring mcp` command: starts an MCP server over stdio so AI coding agents (Claude Code, Cursor, Windsurf) can query and install components directly, without shelling out. Exposes five tools — `list_components`, `search_components`, `get_component_info`, `plan_component_install` (dry-run preview), and `add_component`.',
      },
    ],
  },
  {
    version: '0.19.0',
    date: '2026-08-06',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['navigation-menu'],
        text: 'New `navigation-menu` component: horizontal or vertical top-level navigation with trigger-opened content panels and `link` / `label` / `description` / `separator` primitives.',
      },
      {
        type: 'added',
        componentIds: ['navigation-menu'],
        text: '`sanring-navigation-menu-viewport` — one shared fixed-size panel centered under the trigger group, for bars that want a consistent panel instead of a differently sized one per trigger.',
      },
      {
        type: 'added',
        componentIds: ['navigation-menu'],
        text: '`sanring-navigation-menu-sub` submenu flyouts positioned with CDK Overlay (viewport collision fallback, hover-intent, click, and keyboard navigation).',
      },
      {
        type: 'fixed',
        componentIds: ['sidebar'],
        text: '`SidebarProviderComponent` rendered `display: inline` by default inside flex/grid layouts, breaking the sidebar/main-content width ratio. Fixed with `display: contents`.',
      },
      {
        type: 'fixed',
        componentIds: ['dialog'],
        text: '`DialogFooterComponent` buttons had no gap on mobile where they stack vertically. Added `gap-2` (cancelled at `sm:` where `space-x-2` takes over).',
      },
      {
        type: 'fixed',
        componentIds: ['otp-input'],
        text: '`otp-input` slots could be compressed or overflow on narrow viewports. Host now caps at `max-w-full overflow-x-auto`; each slot is `shrink-0`.',
      },
    ],
  },
  {
    version: '0.18.0',
    date: '2026-08-05',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['sidebar'],
        text: 'New `sidebar` component: a composable application shell sidebar with rail mode, inset layout, sub-menus, action buttons, and badge indicators.',
      },
    ],
  },
  {
    version: '0.17.2',
    date: '2026-08-05',
    changes: [
      {
        type: 'changed',
        text: '`sanring add` now also prompts to update a peer dependency when the installed version spec differs from the registry minimum, keeping copied components aligned with registry metadata.',
      },
    ],
  },
  {
    version: '0.17.1',
    date: '2026-07-28',
    changes: [
      {
        type: 'changed',
        componentIds: ['calendar', 'date-picker'],
        text: '`calendar` and `date-picker` peer dependency renamed from `@sanring/date-picker` to `@sanring/date-picker-core` — the upstream project reassigned the original package name to an unrelated composed widget.',
      },
      {
        type: 'fixed',
        componentIds: ['otp-input'],
        text: '`otp-input` no longer inserts a digit twice on mobile — the browser can ignore `keydown` `preventDefault()` on virtual keyboards, so both the manual update and the browser\'s own `input` event were firing.',
      },
    ],
  },
  {
    version: '0.17.0',
    date: '2026-07-28',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['otp-input'],
        text: 'New `otp-input` component: a one-time password input with individual character slots, keyboard navigation, and paste support.',
      },
      {
        type: 'changed',
        componentIds: ['transfer'],
        text: '`transfer` gains a select-all control and a selected-item count display in each panel header.',
      },
      {
        type: 'fixed',
        componentIds: ['transfer'],
        text: 'Clicking a `transfer` list item now toggles its selection correctly.',
      },
    ],
  },
  {
    version: '0.16.0',
    date: '2026-07-27',
    changes: [
      {
        type: 'changed',
        notable: true,
        componentIds: ['transfer'],
        text: '`transfer` restyled to use design system tokens and gained `mode="one-way"` (read-only target), per-panel search via `setQuery()`, and per-panel pagination via `pageSize` / `nextPage()` / `previousPage()`.',
      },
    ],
  },
  {
    version: '0.15.0',
    date: '2026-07-27',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['transfer'],
        text: 'New `transfer` component: a dual-list shuttle for moving items between two panes (e.g. assigning permissions), composed from the existing `checkbox` component.',
      },
    ],
  },
  {
    version: '0.14.0',
    date: '2026-07-26',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['context-menu'],
        text: 'New `context-menu` component: a right-click menu positioned at the pointer via `@angular/cdk/overlay`, with checkbox items, radio groups, and nested submenus that open on hover with viewport-aware flipping.',
      },
    ],
  },
  {
    version: '0.13.1',
    date: '2026-07-26',
    changes: [
      {
        type: 'changed',
        componentIds: ['calendar'],
        text: '`calendar` month/year jump popover selects now show a chevron-down indicator and use consistent padding and spacing.',
      },
    ],
  },
  {
    version: '0.13.0',
    date: '2026-07-26',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['switch'],
        text: '`switch` thumb now accepts projected icons via `[sanringSwitchIconChecked]` and `[sanringSwitchIconUnchecked]` slots — they toggle automatically with the checked state (e.g. a sun/moon icon). Fully backward compatible.',
      },
    ],
  },
  {
    version: '0.12.0',
    date: '2026-07-22',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['calendar'],
        text: '`calendar` gains an `orientation` input (`\'horizontal\' | \'vertical\'`) controlling how multiple months (`monthsToDisplay > 1`) are laid out.',
      },
      {
        type: 'fixed',
        componentIds: ['calendar'],
        text: 'Calendar month/year jump selects always showed the first option on open due to a `[value]` binding race against `@for`-rendered `<option>`s. Fixed by binding `[selected]` on each `<option>` directly.',
      },
      {
        type: 'fixed',
        componentIds: ['calendar'],
        text: 'Calendar jump selects were left-aligned with dead space; they now share the row evenly with centered text.',
      },
      {
        type: 'fixed',
        componentIds: ['tabs'],
        text: '`tabs` triggers are now `cursor-pointer` instead of the browser default.',
      },
    ],
  },
  {
    version: '0.11.0',
    date: '2026-07-20',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['calendar'],
        text: '`calendar` header label is now clickable, opening a popover with month/year `<select>` jump controls (±100/50 years from today), instead of only stepping one month at a time.',
      },
      {
        type: 'fixed',
        componentIds: ['popover'],
        text: '`popover` `triggerOrigin` changed from a plain property to a signal, fixing overlay positioning for triggers inside an `OnPush` child component (e.g. calendar\'s header label button).',
      },
      {
        type: 'fixed',
        componentIds: ['tree'],
        text: '`tree` keyboard navigation now works — `TreeNodeComponent` implements the `makeFocusable()` no-op that CDK `TreeKeyManager` requires to set the initial roving tab stop.',
      },
      {
        type: 'fixed',
        text: '`add` and `init` no longer accept shell metacharacters in peer-dependency arguments — commands now pass `{ bin, args }` directly with `shell: false` instead of interpolating into a command string.',
      },
      {
        type: 'changed',
        text: '`add --shared-path` is now persisted to `sanring.config.json`, so `diff` / `update` / `remove` use the same custom path instead of always assuming the default.',
      },
      {
        type: 'changed',
        text: '`fetchRegistry` now validates the parsed JSON shape and reports which field is malformed, instead of failing later inside an unrelated command.',
      },
      {
        type: 'changed',
        text: 'Registry lookups use an indexed map instead of repeated `Array.find` scans; file fetches in `add` / `diff` / `update` run with bounded concurrency instead of one at a time.',
      },
    ],
  },
  {
    version: '0.10.0',
    date: '2026-07-20',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'New `sanring doctor` command: checks Node.js version, Angular project detection, `sanring.config.json`, theme file, per-file hash integrity, and registry reachability. Exits 1 on hard errors for CI use. Accepts `--offline` to skip the network check.',
      },
      {
        type: 'added',
        notable: true,
        text: 'New `sanring search <query>` command: fuzzy-searches component names and descriptions (name matches ranked first), highlights the matched substring, and shows a ✔ badge next to already-installed components.',
      },
      {
        type: 'added',
        text: '`sanring info` (no argument) now shows project context: CLI version, Angular detection, config summary, theme status, and full list of installed components. Accepts `--json` for CI and agent use.',
      },
      {
        type: 'added',
        text: '`sanring diff --exit-code` exits 1 when any file differs from the registry — use it as a CI gate to detect component drift.',
      },
      {
        type: 'added',
        text: '`sanring update --trust` promotes files with no recorded hash baseline to silent auto-update, letting pre-v0.9.0 installs catch up without false conflict prompts.',
      },
      {
        type: 'added',
        text: '`sanring list --installed` / `-i` filters the output to only components already installed in the current project.',
      },
      {
        type: 'added',
        text: '`sanring add --diff` previews the line-by-line diff against local files before installing. `sanring add --view` prints the raw registry content without writing anything.',
      },
      {
        type: 'fixed',
        text: '`sanring update` silently skipped files that were added to a component\'s registry entry after the user\'s last install. Those files now appear as "new in registry" and are installed automatically.',
      },
    ],
  },
  {
    version: '0.9.2',
    date: '2026-07-19',
    changes: [
      {
        type: 'changed',
        text: 'Refreshed the `@sanring/cli` README on npm: `diff` / `update` docs now describe the safe-to-update vs needs-review split, and added a standout-features summary.',
      },
    ],
  },
  {
    version: '0.9.1',
    date: '2026-07-19',
    changes: [
      {
        type: 'changed',
        text: '`sanring diff` now labels each file as "safe to update" (registry moved on, you never touched it) or "needs review" (you customized it), reusing the same baseline-hash comparison as `update`.',
      },
    ],
  },
  {
    version: '0.9.0',
    date: '2026-07-18',
    changes: [
      {
        type: 'changed',
        notable: true,
        text: '`sanring update` now tells apart files you never touched since installing from ones you customized: untouched files apply silently; only truly diverged files show a diff and prompt for confirmation.',
      },
      {
        type: 'added',
        text: '`sanring add` and `sanring init` now record a per-file content hash in `sanring.config.json` to make the smart-update comparison possible.',
      },
    ],
  },
  {
    version: '0.8.0',
    date: '2026-07-18',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'Three new commands: `sanring info <component>` (preview files and peer deps without installing), `sanring remove <components...>` (uninstall, refuses to break dependents), and `sanring update` (apply registry changes interactively, one file at a time).',
      },
    ],
  },
  {
    version: '0.7.1',
    date: '2026-07-18',
    changes: [
      {
        type: 'changed',
        text: '`sanring --help` now prints a "Quick start" block with the `init` / `add` command sequence and a note that no `npm install` is needed, instead of leaving first-time users to find that in the README.',
      },
    ],
  },
  {
    version: '0.7.0',
    date: '2026-07-18',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['carousel', 'combobox', 'command', 'dropdown-menu', 'hover-card', 'pagination', 'resizable', 'select', 'table', 'tree'],
        text: 'Added 10 components missing from the CLI registry: `carousel`, `combobox`, `command`, `dropdown-menu`, `hover-card`, `pagination`, `resizable`, `select`, `table`, and `tree`. `npx @sanring/cli add <name>` now works for all of them.',
      },
      {
        type: 'fixed',
        text: '`sanring --version` reported a hardcoded `0.0.1` regardless of the actual published version.',
      },
      {
        type: 'fixed',
        componentIds: ['scroll-area'],
        text: '`sanring add scroll-area` now works — the registry had it registered as `scrollArea`, so only that exact (undocumented) camelCase name was accepted.',
      },
    ],
  },
  {
    version: '0.6.1',
    date: '2026-07-10',
    changes: [
      {
        type: 'fixed',
        componentIds: ['input'],
        text: '`sanring add field` and `sanring add input` produced broken installs. `field` was missing four of its five source files; `input` shipped a stale pre-Field version with no `SanringFieldControl` implementation, and the registry didn\'t declare `field` as a dependency. Both are now fully repaired.',
      },
    ],
  },
  {
    version: '0.6.0',
    date: '2026-07-10',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`sanring init` now writes `src/sanring-theme.css` — the full set of `--sanring-*` design tokens every component reads. Previously components had no visible styling after a fresh install.',
      },
      {
        type: 'added',
        notable: true,
        text: 'New `sanring diff [components...]` command: compares installed files against the current registry line by line, showing what\'s been customized locally versus what changed upstream.',
      },
    ],
  },
  {
    version: '0.5.1',
    date: '2026-07-10',
    changes: [
      {
        type: 'fixed',
        text: 'Synced `registry/shared/utils.ts` with `@sanring/ui`, adding the `uniqueId()` helper. Components with `sharedDeps: ["utils"]` were missing this function.',
      },
    ],
  },
  {
    version: '0.5.0',
    date: '2026-07-06',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['alert-dialog', 'slider', 'stepper', 'timeline'],
        text: 'New components: `alert-dialog` (a Dialog variant requiring an explicit user choice), `slider` (pointer, keyboard, ARIA, and Angular Forms), `stepper` (CDK Stepper with template labels and custom icons), and `timeline` (vertical and horizontal orientation).',
      },
      {
        type: 'changed',
        componentIds: ['dialog'],
        text: '`dialog` gains `DialogMedia` for an icon badge above the title, per-trigger config via `sanringDialogConfig`, and `[sanringDialogClose]="result"` to pass a result value on close.',
      },
    ],
  },
  {
    version: '0.4.0',
    date: '2026-07-06',
    changes: [
      {
        type: 'added',
        notable: true,
        componentIds: ['aspect-ratio', 'textarea'],
        text: 'New `aspect-ratio` directive for responsive media boxes, and new `textarea` directive split from `sanringInput` for native multiline form fields.',
      },
    ],
  },
  {
    version: '0.3.0',
    date: '2026-07-05',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`sanring add` now accepts multiple component names at once and automatically installs each component\'s `componentDeps` (e.g. `sanring add tag` also adds `badge`). Shared files and peer dependencies are deduped across the whole batch.',
      },
    ],
  },
  {
    version: '0.2.1',
    date: '2026-07-03',
    changes: [
      {
        type: 'fixed',
        text: '`pnpm build` now runs a `sync-registry` step that mirrors root `registry/` into the package and fails if any referenced file is missing, preventing a stale registry from shipping silently.',
      },
      {
        type: 'fixed',
        text: 'Remote fallback registry URL was pointing at a tag format (`v<version>`) and path (`packages/cli/registry`) that never existed. Fixed to the correct Changesets tag (`@sanring/cli@<version>`) and root `registry/` path.',
      },
      {
        type: 'added',
        text: 'Unit tests for package-manager detection, config read/write, and registry source-resolution priority.',
      },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-07-03',
    changes: [
      {
        type: 'added',
        notable: true,
        text: '`sanring add --dry-run`: previews which files would be created or overwritten without writing to disk or installing dependencies.',
      },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-06-29',
    changes: [
      {
        type: 'added',
        notable: true,
        text: 'Initial release: `sanring init` scaffolds the config, `sanring add <component>` copies source files and installs peer dependencies, with spinner UX and auto-detection of npm / pnpm / yarn / bun.',
      },
    ],
  },
];

/**
 * Component ids touched by the newest version entry — feeds the "Updated"
 * badge on the components list so it stays in sync with the version history.
 */
export function getRecentlyUpdatedComponentIds(): DocsComponentId[] {
  const latest = cliVersionChangelog[0];
  if (!latest) return [];
  const ids = new Set<DocsComponentId>();
  for (const change of latest.changes) {
    for (const id of change.componentIds ?? []) ids.add(id);
  }
  return [...ids];
}

export function isRecentlyUpdatedComponentId(id: DocsComponentId): boolean {
  return getRecentlyUpdatedComponentIds().includes(id);
}

/** Block ids touched by the newest version entry (same rule as components). */
export function getRecentlyUpdatedBlockIds(): DocsBlockId[] {
  const latest = cliVersionChangelog[0];
  if (!latest) return [];
  return [...new Set(latest.changes.flatMap((change) => change.blockIds ?? []))];
}

export function isRecentlyUpdatedBlockId(id: string): boolean {
  return (getRecentlyUpdatedBlockIds() as string[]).includes(id);
}

export function getRecentlyAddedComponentIds(): DocsComponentId[] {
  const latest = cliVersionChangelog[0];
  if (!latest) return [];
  const ids = new Set<DocsComponentId>();
  for (const change of latest.changes) {
    if (change.type !== 'added' || !change.notable) continue;
    for (const id of change.componentIds ?? []) ids.add(id);
  }
  return [...ids];
}

export { isPatch };
