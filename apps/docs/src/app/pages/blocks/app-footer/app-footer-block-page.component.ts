import { Component, effect, inject } from '@angular/core';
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
import { AppFooterComponent } from '../../../../registry-stage/app-footer';
import { BlockCompositionComponent } from '../block-composition.component';
import { getDocsBlock } from '../blocks.catalog';

@Component({
  selector: 'app-app-footer-block-page',
  imports: [
    AppFooterComponent,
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
          manualSnippet="import { AppFooterComponent } from './components/ui/app-footer';"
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
          <div previewer class="flex h-[280px] w-full min-w-0 flex-col bg-[var(--docs-surface)]">
            <div class="flex items-center border-b border-[var(--docs-border)] px-4 py-2">
              <span class="text-sm font-semibold">blueprint</span>
            </div>
            <main class="grid flex-1 content-start gap-2 p-4" aria-hidden="true">
              <div class="h-4 w-1/3 rounded bg-[var(--docs-elevated)]"></div>
              <div class="h-4 w-2/3 rounded bg-[var(--docs-elevated)]"></div>
              <div class="h-4 w-1/2 rounded bg-[var(--docs-elevated)]"></div>
            </main>
            <sanring-app-footer [product]="product()" [owner]="owner()">
              <span class="font-mono text-xs text-[var(--sanring-muted)]">v1.4.0</span>
            </sanring-app-footer>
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
export class AppFooterBlockPageComponent {
  protected readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);
  protected readonly block = getDocsBlock('app-footer');

  protected readonly product = () => (this.i18n.locale() === 'zh' ? '進銷存' : 'Inventory');
  protected readonly owner = () => (this.i18n.locale() === 'zh' ? '聖環科技' : 'Sanring Tech');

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

  protected readonly usageTs = `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppFooterComponent } from './components/ui/app-footer';

@Component({
  imports: [AppFooterComponent, RouterOutlet],
  templateUrl: './app-shell.html',
})
export class AppShell {
  readonly version = '1.4.0';
}`;

  protected readonly usageHtml = `<div class="flex min-h-dvh flex-col">
  <main class="flex-1">
    <router-outlet />
  </main>

  <!-- © {current year} 聖環科技 · 進銷存 · Powered by sanring-tech -->
  <sanring-app-footer product="進銷存">
    <!-- optional extras after the text -->
    <span class="font-mono text-xs">v{{ version }}</span>
  </sanring-app-footer>
</div>`;
}
