import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button type="button" class="theme-toggle" [attr.aria-pressed]="darkMode()" (click)="toggle()">
      <span>Dark mode</span>
      <span class="theme-toggle-track" aria-hidden="true"></span>
    </button>
  `,
})
export class ThemeToggleComponent {
  private readonly document = inject(DOCUMENT);
  protected readonly darkMode = signal(this.document.documentElement.dataset['theme'] === 'dark');

  protected toggle(): void {
    const dark = !this.darkMode();
    const theme = dark ? 'dark' : 'light';
    this.document.documentElement.dataset['theme'] = theme;
    this.darkMode.set(dark);
    try {
      this.document.defaultView?.localStorage.setItem('ledge-theme', theme);
    } catch {
      // The current page can still use the selected theme when storage is unavailable.
    }
  }
}
