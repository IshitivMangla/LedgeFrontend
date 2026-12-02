import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeToggleComponent } from '../../shared/ui/theme-toggle.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ThemeToggleComponent],
  template: `
    <div class="login-page min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div class="login-panel w-full max-w-sm bg-white border border-slate-200 rounded-lg p-6">
        <div class="flex items-center gap-2.5 mb-5">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white font-semibold text-xs">LG</span>
          <div>
            <h1 class="text-base font-semibold text-slate-900">Ledge ERP</h1>
            <p class="text-xs text-slate-500">Indian Accounting, GST &amp; Logistics</p>
          </div>
        </div>

        <div class="mb-4 flex justify-end"><app-theme-toggle /></div>
        <div class="account-tabs">
          <button
            type="button"
            [attr.aria-pressed]="mode() === 'login'" (click)="mode.set('login')"
            [class]="mode() === 'login' ? 'font-semibold text-blue-600' : 'text-slate-500'"
            class="cursor-pointer"
          >
            Sign In
          </button>

          <button
            type="button"
            [attr.aria-pressed]="mode() === 'register'" (click)="mode.set('register')"
            [class]="mode() === 'register' ? 'font-semibold text-blue-600' : 'text-slate-500'"
            class="cursor-pointer"
          >
            Create Account
          </button>
        </div>

        <form (ngSubmit)="submit()" class="space-y-3">
          @if (mode() === 'register') {
            <div>
              <label for="auth-fullName" class="block text-xs text-slate-600 mb-1">Full Name</label>
              <input id="auth-fullName" [(ngModel)]="fullName" name="fullName" required class="w-full rounded border border-slate-300 px-3 py-1.5" />
            </div>
            <div>
              <label for="auth-phone" class="block text-xs text-slate-600 mb-1">Phone</label>
              <input id="auth-phone" [(ngModel)]="phone" name="phone" class="w-full rounded border border-slate-300 px-3 py-1.5" />
            </div>
          }
          <div>
            <label class="block text-xs text-slate-600 mb-1">Email</label>
            <input [(ngModel)]="email" name="email" type="email" required class="w-full rounded border border-slate-300 px-3 py-1.5" />
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Password</label>
            <input [(ngModel)]="password" name="password" type="password" required minlength="8" class="w-full rounded border border-slate-300 px-3 py-1.5" />
          </div>

          @if (error()) {
            <p class="text-xs text-red-600">{{ error() }}</p>
          }

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full rounded-md bg-blue-600 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {{ loading() ? 'Please wait...' : (mode() === 'login' ? 'Sign In' : 'Create Account') }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly error = signal('');

  email = '';
  password = '';
  fullName = '';
  phone = '';

  submit(): void {
    this.error.set('');
    this.loading.set(true);
    const req$ = this.mode() === 'login'
      ? this.auth.login(this.email, this.password)
      : this.auth.register(this.email, this.fullName, this.phone, this.password);

    req$.subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.loading.set(false);
        const fieldErrors = err?.error?.fieldErrors
          ? Object.entries(err.error.fieldErrors as Record<string, string>)
              .map(([k, v]) => `${k}: ${v}`)
              .join(', ')
          : '';
        const serverMsg =
          fieldErrors ||
          err?.error?.message ||
          (typeof err?.error === 'string' && err.error.trim()
            ? err.error.trim().slice(0, 140)
            : '');
        const msg =
          serverMsg ||
          (err?.status === 0
            ? 'Cannot reach backend server (check API_URL, CORS_ALLOWED_ORIGINS, or wait 30-50s if Render backend is waking up)'
            : err?.status
              ? `Request failed (HTTP ${err.status}${err.statusText ? ' ' + err.statusText : ''})`
              : '') ||
          (this.mode() === 'register' ? 'Registration failed' : 'Authentication failed');
        this.error.set(msg);
      },
    });
  }
}
