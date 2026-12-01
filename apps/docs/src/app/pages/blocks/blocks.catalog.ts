import { TranslationKey } from '../../i18n/translations';
import { DocsComponentId } from '../../navigation/docs-navigation';

export type DocsBlockId =
  | 'dashboard-shell'
  | 'login'
  | 'table-page'
  | 'org-chart'
  | 'account-menu'
  | 'app-footer'
  | 'notification-bell'
  | 'announcement-banner';

export interface DocsBlockDefinition {
  id: DocsBlockId;
  /** CLI target, e.g. `block/org-chart`. */
  installName: string;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  scenarioKey: TranslationKey;
  compositionKey: TranslationKey;
  notesKey?: TranslationKey;
  componentDeps: readonly DocsComponentId[];
  peerDependencies?: Readonly<Record<string, string>>;
  path: `/blocks/${DocsBlockId}`;
}

export const docsBlockCatalog: readonly DocsBlockDefinition[] = [
  {
    id: 'dashboard-shell',
    installName: 'block/dashboard-shell',
    titleKey: 'blocks.dashboard.title',
    descriptionKey: 'blocks.dashboard.body',
    scenarioKey: 'blocks.dashboard.scenario',
    compositionKey: 'blocks.dashboard.composition',
    componentDeps: ['sidebar', 'dropdown-menu', 'avatar', 'breadcrumb', 'badge'],
    path: '/blocks/dashboard-shell',
  },
  {
    id: 'login',
    installName: 'block/login',
    titleKey: 'blocks.login.title',
    descriptionKey: 'blocks.login.body',
    scenarioKey: 'blocks.login.scenario',
    compositionKey: 'blocks.login.composition',
    componentDeps: [
      'card',
      'field',
      'input',
      'label',
      'button',
      'checkbox',
      'link',
      'divider',
      'alert',
    ],
    path: '/blocks/login',
  },
  {
    id: 'table-page',
    installName: 'block/table-page',
    titleKey: 'blocks.table.title',
    descriptionKey: 'blocks.table.body',
    scenarioKey: 'blocks.table.scenario',
    compositionKey: 'blocks.table.composition',
    componentDeps: [
      'table',
      'pagination',
      'input',
      'select',
      'dropdown-menu',
      'checkbox',
      'badge',
      'sheet',
      'skeleton',
      'toast',
      'field',
      'button',
    ],
    path: '/blocks/table-page',
  },
  {
    id: 'org-chart',
    installName: 'block/org-chart',
    titleKey: 'blocks.org.title',
    descriptionKey: 'blocks.org.body',
    scenarioKey: 'blocks.org.scenario',
    compositionKey: 'blocks.org.composition',
    notesKey: 'blocks.org.notes',
    componentDeps: ['avatar', 'badge', 'button', 'skeleton', 'tree'],
    peerDependencies: { elkjs: '^0.12.0' },
    path: '/blocks/org-chart',
  },
  {
    id: 'account-menu',
    installName: 'block/account-menu',
    titleKey: 'blocks.accountMenu.title',
    descriptionKey: 'blocks.accountMenu.body',
    scenarioKey: 'blocks.accountMenu.scenario',
    compositionKey: 'blocks.accountMenu.composition',
    notesKey: 'blocks.accountMenu.notes',
    componentDeps: ['dropdown-menu', 'avatar'],
    peerDependencies: { '@lucide/angular': '^1.18.0' },
    path: '/blocks/account-menu',
  },
  {
    id: 'app-footer',
    installName: 'block/app-footer',
    titleKey: 'blocks.footer.title',
    descriptionKey: 'blocks.footer.body',
    scenarioKey: 'blocks.footer.scenario',
    compositionKey: 'blocks.footer.composition',
    notesKey: 'blocks.footer.notes',
    componentDeps: [],
    path: '/blocks/app-footer',
  },
  {
    id: 'notification-bell',
    installName: 'block/notification-bell',
    titleKey: 'blocks.bell.title',
    descriptionKey: 'blocks.bell.body',
    scenarioKey: 'blocks.bell.scenario',
    compositionKey: 'blocks.bell.composition',
    notesKey: 'blocks.bell.notes',
    componentDeps: ['popover', 'spinner', 'toast'],
    peerDependencies: { '@lucide/angular': '^1.18.0' },
    path: '/blocks/notification-bell',
  },
  {
    id: 'announcement-banner',
    installName: 'block/announcement-banner',
    titleKey: 'blocks.announcement.title',
    descriptionKey: 'blocks.announcement.body',
    scenarioKey: 'blocks.announcement.scenario',
    compositionKey: 'blocks.announcement.composition',
    notesKey: 'blocks.announcement.notes',
    componentDeps: [],
    peerDependencies: { '@lucide/angular': '^1.18.0' },
    path: '/blocks/announcement-banner',
  },
];

export function getDocsBlock(id: DocsBlockId): DocsBlockDefinition {
  const block = docsBlockCatalog.find((item) => item.id === id);
  if (!block) throw new Error(`Unknown docs block: ${id}`);
  return block;
}
