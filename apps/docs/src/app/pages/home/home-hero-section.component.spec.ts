import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { version as cliPackageVersion } from '../../../../../../packages/cli/package.json';
import { cliVersionChangelog } from '../changelog/component-changelog';
import { HomeHeroSectionComponent } from './home-hero-section.component';

describe('HomeHeroSectionComponent release badge', () => {
  async function render() {
    TestBed.configureTestingModule({
      imports: [HomeHeroSectionComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(HomeHeroSectionComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the @sanring/cli package.json version', async () => {
    const el = await render();
    expect(el.querySelector('[data-testid="home-release-version"]')?.textContent?.trim()).toBe(
      `v${cliPackageVersion}`,
    );
  });

  // Holds both before and after the docs entry lands, so the changesets
  // "Version Packages" PR (package.json bump only) stays green.
  it('links to version notes when they cover the release, else to CHANGELOG.md', async () => {
    const el = await render();
    const badge = el.querySelector<HTMLAnchorElement>('[data-testid="home-release-badge"]');
    const hasNotes = cliVersionChangelog.some((entry) => entry.version === cliPackageVersion);
    if (hasNotes) {
      expect(badge?.getAttribute('href')).toBe('/version-notes');
    } else {
      expect(badge?.getAttribute('href')).toBe(
        'https://github.com/sanringtech/ui/blob/main/packages/cli/CHANGELOG.md',
      );
      expect(badge?.getAttribute('target')).toBe('_blank');
    }
  });
});
