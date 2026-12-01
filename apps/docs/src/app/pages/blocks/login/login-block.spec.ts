// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
import { Component } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import { LoginComponent } from '../../../../registry-stage/login';

type Credentials = { email: string; password: string; rememberMe: boolean };

@Component({
  imports: [LoginComponent],
  template: `<sanring-login [error]="error" (submitted)="sent.push($event)" />`,
})
class LoginHost {
  error: string | null = null;
  sent: Credentials[] = [];
}

async function setup(error: string | null = null) {
  const fixture = TestBed.createComponent(LoginHost);
  fixture.componentInstance.error = error;
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

function labelNamed(el: HTMLElement, text: string): HTMLLabelElement {
  const label = [...el.querySelectorAll('label')].find((l) => l.textContent?.trim() === text);
  expect(label, `label "${text}"`).toBeTruthy();
  return label!;
}

/** The control a `<label>` points at, the way assistive tech resolves it. */
function controlFor(el: HTMLElement, text: string): HTMLElement {
  const id = labelNamed(el, text).getAttribute('for');
  expect(id, `label "${text}" has a for`).toBeTruthy();
  return el.querySelector(`[id="${id}"]`) as HTMLElement;
}

async function type(fixture: ComponentFixture<unknown>, input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
  await fixture.whenStable();
}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('login block', { timeout: 30_000 }, () => {
  it('renders a titled form whose fields are labelled and required', async () => {
    const { el } = await setup();
    expect(el.querySelector('h1')?.textContent).toContain('Sign in');
    expect(el.querySelector('form')).toBeTruthy();

    const email = controlFor(el, 'Email') as HTMLInputElement;
    const secret = controlFor(el, 'Password') as HTMLInputElement;
    expect(email.type).toBe('email');
    expect(email.required).toBe(true);
    expect(email.getAttribute('autocomplete')).toBe('email');
    expect(secret.type).toBe('password');
    expect(secret.required).toBe(true);
    expect(secret.getAttribute('autocomplete')).toBe('current-password');

    expect(controlFor(el, 'Remember me').getAttribute('role')).toBe('checkbox');
    expect(el.querySelector('button[type="submit"]')?.textContent).toContain('Sign in');
  });

  it('emits the typed credentials on submit', async () => {
    const { fixture, el } = await setup();
    const typedSecret = 'correct-horse';
    await type(fixture, controlFor(el, 'Email') as HTMLInputElement, 'ada@acme.dev');
    await type(fixture, controlFor(el, 'Password') as HTMLInputElement, typedSecret);
    controlFor(el, 'Remember me').click();
    fixture.detectChanges();

    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    const [sent] = fixture.componentInstance.sent;
    expect(fixture.componentInstance.sent.length).toBe(1);
    expect(sent.email).toBe('ada@acme.dev');
    expect(sent.password).toBe(typedSecret);
    expect(sent.rememberMe).toBe(true);
  });

  it('clicking the "Remember me" label toggles the checkbox', async () => {
    const { fixture, el } = await setup();
    const remember = controlFor(el, 'Remember me');
    expect(remember.getAttribute('aria-checked')).toBe('false');
    labelNamed(el, 'Remember me').click();
    fixture.detectChanges();
    expect(remember.getAttribute('aria-checked')).toBe('true');
  });

  it('shows the error as an alert', async () => {
    const { el } = await setup('Wrong email or password.');
    const alert = el.querySelector('[role="alert"]');
    expect(alert).toBeTruthy();
    expect(alert?.textContent).toContain('Wrong email or password.');
  });

  it('has no axe violations (with and without an error)', async () => {
    await expectNoA11yViolations((await setup()).el);
    await expectNoA11yViolations((await setup('Wrong email or password.')).el);
  });
});
