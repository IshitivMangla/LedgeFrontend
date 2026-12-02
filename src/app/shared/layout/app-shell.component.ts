import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ErpApiService } from '../../core/api/erp-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { TenantStore } from '../../core/tenant/tenant.store';
import { UiIconComponent, UiIconName } from '../ui/ui-icon.component';
import { ThemeToggleComponent } from '../ui/theme-toggle.component';

interface NavGroup {
  label: string;
  items: Array<{ label: string; path: string; icon: UiIconName }>;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive, UiIconComponent, ThemeToggleComponent],
  template: `
    <div class="workspace min-h-screen flex bg-slate-50 text-slate-900">
      <div class="mobile-bar">
        <strong>Ledge</strong>
        <button type="button" aria-controls="workspace-nav" [attr.aria-expanded]="menuOpen()" (click)="menuOpen.set(!menuOpen())">{{ menuOpen() ? 'Close menu' : 'Menu' }}</button>
      </div>
      <aside id="workspace-nav" [class.open]="menuOpen()" class="workspace-nav w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div class="h-14 px-4 flex items-center gap-2.5 border-b border-slate-200">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white font-semibold text-xs">LG</span>
          <div>
            <div class="text-sm font-semibold tracking-tight text-slate-900">Ledge</div>
            <div class="text-[11px] text-slate-500 -mt-0.5">Accounting &amp; GST ERP</div>
          </div>
        </div>

        <nav aria-label="Workspace navigation" class="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          @for (group of navGroups; track group.label) {
            <div>
              <div class="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {{ group.label }}
              </div>
              <div class="space-y-0.5">
                @for (item of group.items; track item.path) {
                  <a
                    [routerLink]="item.path" (click)="menuOpen.set(false)" ariaCurrentWhenActive="page"
                    routerLinkActive="bg-blue-50 text-blue-700 font-medium"
                    class="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <app-icon [name]="item.icon" cls="w-4 h-4 shrink-0 opacity-80" />
                    <span class="truncate">{{ item.label }}</span>
                  </a>
                }
              </div>
            </div>
          }
        </nav>

        <div class="p-3 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="font-medium text-slate-700 truncate">{{ auth.userName() || auth.userEmail() }}</div>
            <button
              type="button"
              (click)="auth.logout()"
              class="mt-1 text-slate-500 hover:text-slate-900 underline cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- Top Context Bar -->
        <header class="min-h-14 bg-white border-b border-slate-200 px-5 py-2 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="flex items-center gap-1.5">
              <label class="text-xs text-slate-500">Company</label>
              <select
                aria-label="Company" class="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                [ngModel]="tenant.companyId()"
                (ngModelChange)="onCompanyChange($event)"
              >
                @if (tenant.companies().length === 0) {
                  <option [ngValue]="null">No Company</option>
                }
                @for (c of tenant.companies(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }} ({{ c.stateCode }})</option>
                }
              </select>
            </div>

            @if (tenant.branches().length > 0) {
              <div class="flex items-center gap-1.5">
                <label class="text-xs text-slate-500">Branch</label>
                <select
                  class="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
                  aria-label="Branch" [ngModel]="tenant.branchId()"
                  (ngModelChange)="tenant.selectBranch($event)"
                >
                  @for (b of tenant.branches(); track b.id) {
                    <option [ngValue]="b.id">{{ b.name }}</option>
                  }
                </select>
              </div>
            }

            @if (tenant.financialYears().length > 0) {
              <div class="flex items-center gap-1.5">
                <label class="text-xs text-slate-500">FY</label>
                <select
                  class="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
                  aria-label="Financial year" [ngModel]="tenant.financialYearId()"
                  (ngModelChange)="tenant.selectFinancialYear($event)"
                >
                  @for (fy of tenant.financialYears(); track fy.id) {
                    <option [ngValue]="fy.id">{{ fy.label }}</option>
                  }
                </select>
              </div>
            }
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="showNewCompany.set(true)"
              class="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <app-icon name="plus" cls="w-3.5 h-3.5" />
              <span>New Company</span>
            </button>
            @if (tenant.activeCompany()) {
              <a
                routerLink="/admin"
                [queryParams]="{ tab: 'company' }"
                class="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <app-icon name="building" cls="w-3.5 h-3.5" />
                <span>Edit Company</span>
              </a>
              <a
                routerLink="/admin"
                [queryParams]="{ tab: 'data' }"
                class="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <app-icon name="upload" cls="w-3.5 h-3.5" />
                <span>Import / Export</span>
              </a>
            }
            <app-theme-toggle />
            <span class="hidden xl:inline-block text-[11px] text-slate-400 pl-2">Ctrl+N Invoice</span>
          </div>
        </header>

        <!-- Page Content -->
        <main id="workspace-content" tabindex="-1" class="flex-1 p-5 overflow-y-auto">
          @if (auth.contextBusy()) {
            <p role="status">Loading workspace...</p>
          } @else if (auth.contextError()) {
            <p role="alert">{{ auth.contextError() }} <button class="underline" (click)="auth.loadTenantContext()">Retry</button></p>
          } @else if (!tenant.activeCompany()) {
            <div class="max-w-lg mx-auto mt-10 bg-white border border-slate-200 rounded-lg p-6">
              <h2 class="text-base font-semibold text-slate-900">Create your first company</h2>
              <p class="text-xs text-slate-500 mt-1">
                Sets up your Indian Chart of Accounts, 16 Voucher Types, GST slabs, and active Financial Year automatically.
              </p>
              <button
                type="button"
                (click)="showNewCompany.set(true)"
                class="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                <app-icon name="plus" cls="w-3.5 h-3.5" />
                <span>Create Company</span>
              </button>
            </div>
          } @else {
            @for (key of [contextKey()]; track key) { <router-outlet /> }
          }
        </main>
      </div>
    </div>

    <!-- New Company Modal -->
    @if (showNewCompany()) {
      <div class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
        <div role="dialog" aria-labelledby="new-company-title" class="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 id="new-company-title" class="text-sm font-semibold text-slate-900">Create Company</h3>
            <button
              type="button"
              (click)="showNewCompany.set(false)"
              aria-label="Close"
              class="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-slate-600 mb-1">Company Code</label>
              <input [(ngModel)]="newCo.code" placeholder="ACME01" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">State Code</label>
              <input [(ngModel)]="newCo.stateCode" placeholder="27" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs text-slate-600 mb-1">Company Name</label>
              <input [(ngModel)]="newCo.name" placeholder="Shree Ganesh Traders Pvt Ltd" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">State Name</label>
              <input [(ngModel)]="newCo.stateName" placeholder="Maharashtra" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">GSTIN (optional)</label>
              <input [(ngModel)]="newCo.gstin" placeholder="27AABCS1429B1ZS" class="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono" />
            </div>
          </div>
          @if (companyError()) {
            <p class="text-xs text-red-600">{{ companyError() }}</p>
          }
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" (click)="showNewCompany.set(false)" class="rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="button" (click)="createCompany()" class="rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">Create</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AppShellComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly tenant = inject(TenantStore);
  private readonly api = inject(ErpApiService);
  private readonly router = inject(Router);

  readonly contextKey = computed(() => [this.tenant.companyId(), this.tenant.branchId(), this.tenant.financialYearId()].join('/'));
  readonly menuOpen = signal(false);
  readonly showNewCompany = signal(false);
  readonly companyError = signal('');

  newCo = { code: '', name: '', stateName: 'Maharashtra', stateCode: '27', gstin: '' };

  readonly navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [{ label: 'Dashboard', path: '/dashboard', icon: 'dashboard' }],
    },
    {
      label: 'Accounting',
      items: [
        { label: 'Chart of Accounts', path: '/accounting/ledgers', icon: 'ledger' },
        { label: 'Vouchers & Journal', path: '/accounting/vouchers', icon: 'voucher' },
        { label: 'Financial Statements', path: '/accounting/statements', icon: 'statement' },
      ],
    },
    {
      label: 'Sales & Purchases',
      items: [
        { label: 'Customers', path: '/sales/customers', icon: 'users' },
        { label: 'Sales Invoices', path: '/sales/invoices', icon: 'invoice' },
        { label: 'Suppliers', path: '/purchases/suppliers', icon: 'users' },
        { label: 'Purchase Invoices', path: '/purchases/invoices', icon: 'invoice' },
      ],
    },
    {
      label: 'Inventory & Tax',
      items: [
        { label: 'Products & Stock', path: '/inventory', icon: 'box' },
        { label: 'GST, E-Invoice & Rules', path: '/gst', icon: 'receipt' },
      ],
    },
    {
      label: 'Logistics & Finance',
      items: [
        { label: 'Transportation & Freight', path: '/transportation', icon: 'truck' },
        { label: 'Banking & Reconciliation', path: '/banking', icon: 'bank' },
      ],
    },
    {
      label: 'Operations & Admin',
      items: [
        { label: 'Payroll, Mfg, Assets & AI', path: '/operations', icon: 'cog' },
        { label: 'Users, Roles & Audit', path: '/admin', icon: 'shield' },
      ],
    },
  ];

  ngOnInit(): void {
    this.auth.loadTenantContext();
  }

  onCompanyChange(companyId: number | null): void {
    if (!companyId) return;
    const found = this.tenant.companies().find((c) => c.id === companyId) ?? null;
    this.tenant.selectCompany(found);
    if (found) {
      this.auth.refreshCompanyMetadata();
    }
  }

  createCompany(): void {
    this.companyError.set('');
    this.api.createCompany(this.newCo).subscribe({
      next: () => {
        this.showNewCompany.set(false);
        this.newCo = { code: '', name: '', stateName: 'Maharashtra', stateCode: '27', gstin: '' };
        this.auth.loadTenantContext();
      },
      error: (err) => this.companyError.set(err?.error?.message || 'Failed to create company'),
    });
  }

  @HostListener('window:keydown', ['$event'])
  onShortcut(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.menuOpen()) {
      this.menuOpen.set(false);
      document.querySelector<HTMLButtonElement>('.mobile-bar button')?.focus();
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      void this.router.navigateByUrl('/sales/invoices');
    } else if (event.key === 'Escape' && this.showNewCompany()) {
      this.showNewCompany.set(false);
    }
  }
}
