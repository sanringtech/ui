# Sanring UI

Headless Angular UI components — copy and paste into your project.

Built with Angular 22, Tailwind CSS v4, and `@angular/aria` for accessibility.

Documentation: [ui.sanring.dev](https://ui.sanring.dev)

---

## Usage

```bash
# Add a component to your project
npx @sanring/cli@latest add accordion

# List all available components
npx @sanring/cli@latest list
```

Works with any package manager:

```bash
pnpm dlx @sanring/cli@latest add accordion
yarn dlx @sanring/cli@latest add accordion
bunx @sanring/cli@latest add accordion
```

Components are copied directly into your source code — you own them and can modify them freely.

---

## Available Components

accordion · alert · alert-dialog · aspect-ratio · avatar · badge · breadcrumb · button · calendar · card · carousel · checkbox · collapsible · color-picker · combobox · command · context-menu · date-field · date-picker · dialog · divider · dropdown-menu · field · file-upload · hover-card · image-cropper · input · label · link · navigation-menu · otp-input · pagination · popover · progress · radio · resizable · rich-text-editor · scroll-area · select · sheet · sidebar · skeleton · slider · sortable · spinner · stepper · switch · table · tabs · tag · textarea · timeline · toast · toggle · tooltip · transfer · tree

---

## Blocks

Blocks are page-level templates composed from the components above. Add one with the `block/` prefix:

```bash
npx @sanring/cli@latest add block/<name>

# e.g.
npx @sanring/cli@latest add block/dashboard-shell
```

| Block                 | Description                                                                         |
| --------------------- | ----------------------------------------------------------------------------------- |
| `dashboard-shell`     | App chrome with sidebar navigation, breadcrumbs, and a user menu                    |
| `login`               | Sign-in page with email, password, remember-me, and error alert                     |
| `table-page`          | Data table page with search, status filter, row selection, sheet editor, and toast  |
| `org-chart`           | Org chart with dual managers, dotted-line reporting, pan/zoom, and a tree directory |
| `account-menu`        | Account menu with avatar, settings, language, theme, and sign out                   |
| `app-footer`          | Full-width footer with year, owner, and product                                     |
| `notification-bell`   | Notification bell with unread count, list panel, and mark-all-as-read               |
| `announcement-banner` | Floating announcement cards with optional link and dismiss                          |

---

## How it works

This is a **copy-paste component library**, not a traditional npm package.

When you run `npx @sanring/cli@latest add accordion`:

1. CLI fetches the component source from this repository
2. Files are written directly into your project (`src/app/components/ui/`)
3. You own the code — modify it however you need

---

## Monorepo Structure

```
sanring-ui/
├── apps/docs/        ← Documentation site
├── packages/ui/      ← Component source (development only)
├── packages/cli/     ← @sanring/cli published to npm
└── registry/         ← Component templates fetched by CLI
```

---

## Tech Stack

|                 |                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Framework       | [Angular 22](https://angular.dev)                                                                 |
| Styling         | [Tailwind CSS v4](https://tailwindcss.com)                                                        |
| Accessibility   | [@angular/aria](https://angular.dev/guide/aria) + [@angular/cdk](https://material.angular.io/cdk) |
| Icons           | [@lucide/angular](https://lucide.dev)                                                             |
| Package Manager | [pnpm](https://pnpm.io)                                                                           |
| Versioning      | [Changesets](https://github.com/changesets/changesets)                                            |

---

## License

[MIT](./LICENSE) © 2026 sanring
