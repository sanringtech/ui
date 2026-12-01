// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import { AppFooterComponent } from '../../../../registry-stage/app-footer';

@Component({
  imports: [AppFooterComponent],
  template: `
    <footer>
      <sanring-app-footer product="進銷存"><a href="/changelog">v1.2.0</a></sanring-app-footer>
    </footer>
  `,
})
class FooterHost {}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('app-footer block', { timeout: 30_000 }, () => {
  function setup() {
    const fixture = TestBed.createComponent(FooterHost);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders © current year, owner and product, the powered-by line and projected extras', () => {
    const el = setup();
    const year = new Date().getFullYear();
    expect(el.querySelector('[data-testid="footer-copyright"]')?.textContent).toBe(`© ${year} 聖環科技 · 進銷存`);
    expect(el.textContent).toContain('Powered by sanring-tech');
    expect(el.querySelector('a[href="/changelog"]')?.textContent).toBe('v1.2.0');
  });

  it('hides the decorative separator from assistive tech', () => {
    const el = setup();
    const dot = [...el.querySelectorAll('p')].find((p) => p.textContent?.trim() === '·');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no axe violations', async () => {
    await expectNoA11yViolations(setup());
  });
});
