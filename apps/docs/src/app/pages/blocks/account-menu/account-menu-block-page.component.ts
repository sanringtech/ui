import { Component, effect, inject, signal } from '@angular/core';
import { ComponentPageSectionDefinition } from '../../../docs-schema/component-page.types';
import { I18nService } from '../../../i18n/i18n.service';
import { SeoService } from '../../../seo/seo.service';
import {
  ComponentPageCodeBlock,
  ComponentPageCodePreviewer,
  ComponentPageComponent,
  ComponentPageInstallationComponent,
  ComponentPageSectionComponent,
  DocsPageHeaderComponent,
} from '../../../layouts/component-page';
import {
  ACCOUNT_MENU_LABELS_EN,
  ACCOUNT_MENU_LABELS_ZH_HANT,
  AccountMenuComponent,
  type AccountMenuLanguage,
  type AccountMenuUser,
} from '../../../../registry-stage/account-menu';
import { BlockCompositionComponent } from '../block-composition.component';
import { getDocsBlock } from '../blocks.catalog';

@Component({
  selector: 'app-account-menu-block-page',
  imports: [
    AccountMenuComponent,
    BlockCompositionComponent,
    ComponentPageCodeBlock,
    ComponentPageCodePreviewer,
    ComponentPageComponent,
    ComponentPageInstallationComponent,
    ComponentPageSectionComponent,
    DocsPageHeaderComponent,
  ],
  template: `
    <app-component-page [sections]="sections">
      <app-docs-page-header
        [title]="i18n.t(block.titleKey)"
        [description]="i18n.t(block.descriptionKey)"
        eyebrow="blocks / {{ block.id }}"
      />

      <app-component-page-section [section]="sections[0]">
        <p class="mt-0 text-base leading-[1.7] text-[var(--docs-muted)]">
          {{ i18n.t(block.scenarioKey) }}
        </p>
      </app-component-page-section>

      <app-component-page-section [section]="sections[1]">
        <p class="mt-0 text-base leading-[1.7] text-[var(--docs-muted)]">
          {{ i18n.t(block.compositionKey) }}
        </p>
        <p class="mt-2 text-sm text-[var(--docs-muted)]">
          {{ i18n.t('blocks.section.compositionHint') }}
        </p>
        <div class="mt-4">
          <app-block-composition
            [componentDeps]="block.componentDeps"
            [peerDependencies]="block.peerDependencies"
            [componentsLabel]="i18n.t('blocks.section.components')"
            [peersLabel]="i18n.t('blocks.section.peers')"
          />
        </div>
      </app-component-page-section>

      <app-component-page-section [section]="sections[2]">
        <app-component-page-installation
          [componentName]="block.installName"
          manualSnippet="import { AccountMenuComponent } from './components/ui/account-menu';"
        />
      </app-component-page-section>

      <app-component-page-section [section]="sections[3]">
        <div class="grid gap-6">
          <app-component-page-code-block [code]="usageTs" language="typescript" />
          <app-component-page-code-block [code]="usageHtml" language="angular-html" />
        </div>
      </app-component-page-section>

      <app-component-page-section [section]="sections[4]">
        <app-component-page-code-previewer [code]="usageHtml" language="angular-html">
          <div previewer class="flex min-h-[320px] w-full min-w-0 flex-col items-center gap-6 bg-[var(--docs-surface)] p-6">
            <div class="flex w-full max-w-xl items-center justify-between gap-4 rounded-[var(--sanring-radius)] border border-[var(--docs-border)] px-4 py-2">
              <span class="text-sm font-semibold">blueprint</span>
              <sanring-account-menu
                [user]="user"
                accountCenterUrl="https://auth.example.com/"
                [languages]="languages"
                [activeLanguage]="activeLanguage()"
                [isDark]="isDark()"
                [labels]="labels()"
                [badgeCount]="2"
                (themeToggle)="onThemeToggle()"
                (languageChange)="onLanguageChange($event)"
                (logout)="lastEvent.set('logout')"
              />
            </div>
            <p class="m-0 text-sm text-[var(--docs-muted)]" data-testid="account-menu-preview-event">
              {{ i18n.t('blocks.accountMenu.preview.lastEvent') }}
              <code class="font-mono">{{ lastEvent() ?? '—' }}</code>
            </p>
          </div>
        </app-component-page-code-previewer>
      </app-component-page-section>

      <app-component-page-section [section]="sections[5]">
        <p class="mt-0 text-base leading-[1.7] text-[var(--docs-muted)]">
          {{ i18n.t(block.notesKey!) }}
        </p>
      </app-component-page-section>
    </app-component-page>
  `,
})
export class AccountMenuBlockPageComponent {
  protected readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);
  protected readonly block = getDocsBlock('account-menu');

  protected readonly user: AccountMenuUser = { name: 'Alex Chen', email: 'alex.chen@example.com' };
  protected readonly languages: readonly AccountMenuLanguage[] = [
    { code: 'zh-Hant', label: '繁體中文' },
    { code: 'en', label: 'English' },
  ];
  protected readonly activeLanguage = signal('zh-Hant');
  protected readonly isDark = signal(false);
  protected readonly lastEvent = signal<string | null>(null);

  protected readonly labels = () =>
    this.i18n.locale() === 'zh' ? ACCOUNT_MENU_LABELS_ZH_HANT : ACCOUNT_MENU_LABELS_EN;

  constructor() {
    effect(() => {
      this.seo.setPage({
        title: this.i18n.t(this.block.titleKey),
        description: this.i18n.t(this.block.descriptionKey),
      });
    });
  }

  protected readonly sections: readonly ComponentPageSectionDefinition[] = [
    { id: 'scenario', titleKey: 'blocks.section.scenario' },
    { id: 'composition', titleKey: 'blocks.section.composition' },
    { id: 'installation', titleKey: 'blocks.section.installation' },
    { id: 'usage', titleKey: 'blocks.section.usage' },
    { id: 'preview', titleKey: 'blocks.section.preview' },
    { id: 'notes', titleKey: 'blocks.section.notes' },
  ];

  protected readonly usageTs = `import { Component, signal } from '@angular/core';
import {
  ACCOUNT_MENU_LABELS_EN,
  AccountMenuComponent,
  type AccountMenuLanguage,
  type AccountMenuUser,
} from './components/ui/account-menu';

@Component({
  imports: [AccountMenuComponent],
  templateUrl: './app-header.html',
})
export class AppHeader {
  // From your auth session (sanring-sso userinfo).
  readonly user = signal<AccountMenuUser | null>(null);
  // SSO account center; null (e.g. local dev login) hides the account items and sign out.
  readonly accountCenterUrl = 'https://auth.sanring.com/';
  readonly languages: AccountMenuLanguage[] = [
    { code: 'zh-Hant', label: '繁體中文' },
    { code: 'en', label: 'English' },
  ];
  readonly language = signal('zh-Hant');
  readonly dark = signal(false);
  readonly labels = ACCOUNT_MENU_LABELS_EN; // defaults to Traditional Chinese

  toggleTheme() {
    this.dark.update((dark) => !dark);
  }

  setLanguage(code: string) {
    this.language.set(code);
  }

  signOut() {
    // clear your session, then redirect to the SSO end-session endpoint
  }
}`;

  protected readonly usageHtml = `<sanring-account-menu
  [user]="user()"
  [accountCenterUrl]="accountCenterUrl"
  [languages]="languages"
  [activeLanguage]="language()"
  [isDark]="dark()"
  [labels]="labels"
  (themeToggle)="toggleTheme()"
  (languageChange)="setLanguage($event)"
  (logout)="signOut()"
/>`;

  protected onThemeToggle(): void {
    this.isDark.update((dark) => !dark);
    this.lastEvent.set('themeToggle');
  }

  protected onLanguageChange(code: string): void {
    this.activeLanguage.set(code);
    this.lastEvent.set(`languageChange('${code}')`);
  }
}
