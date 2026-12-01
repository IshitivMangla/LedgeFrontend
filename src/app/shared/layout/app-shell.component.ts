import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ErpApiService } from '../../core/api/erp-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { TenantStore } from '../../core/tenant/tenant.store';

interface NavGroup {
  label: string;
  items: Array<{ label: string; path: string }>;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex bg-slate-50 text-slate-900">
      <!-- Left Navigation Sidebar -->
      <aside class="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div class="h-13 px-4 flex items-center justify-between border-b border-slate-200">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white font-semibold text-xs">LG</span>
            <div>
              <div class="text-sm font-semibold tracking-tight text-slate-900">Ledge</div>
              <div class="text-[11px] text-slate-500 -mt-0.5">Accounting &amp; GST ERP</div>
            </div>
          </div>
        </div>

        <nav class="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          @for (group of navGroups; track group.label) {
            <div>
              <div class="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {{ group.label }}
              </div>
              <div class="space-y-0.5">
                @for (item of group.items; track item.path) {
                  <a
                    [routerLink]="item.path"
                    routerLinkActive="bg-blue-50 text-blue-700 font-medium"
                    class="block px-2.5 py-1.5 rounded-md text-[13px] text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    {{ item.label }}
                  </a>
                }
              </div>
            </div>
          }
        </nav>

        <div class="p-3 border-t border-slate-200 text-xs text-slate-500">
          <div class="font-medium text-slate-700 truncate">{{ auth.userName() || auth.userEmail() }}</div>
          <button
            type="button"
            (click)="auth.logout()"
            class="mt-1.5 text-slate-500 hover:text-slate-900 underline cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- Compact Top Bar -->
        <header class="h-13 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2.5 flex-wrap">
            <label class="text-xs text-slate-500">Company</label>
            <select
              class="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
              [ngModel]="tenant.companyId()"
              (ngModelChange)="onCompanyChange($event)"
            >
              @for (c of tenant.companies(); track c.id) {
                <option [ngValue]="c.id">{{ c.name }} ({{ c.stateCode }})</option>
              }
            </select>

            @if (tenant.branches().length > 0) {
              <label class="text-xs text-slate-500 ml-2">Branch</label>
              <select
                class="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
                [ngModel]="tenant.branchId()"
                (ngModelChange)="tenant.selectBranch($event)"
              >
                @for (b of tenant.branches(); track b.id) {
                  <option [ngValue]="b.id">{{ b.name }}</option>
                }
              </select>
            }

            @if (tenant.financialYears().length > 0) {
              <label class="text-xs text-slate-500 ml-2">FY</label>
              <select
                class="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
                [ngModel]="tenant.financialYearId()"
                (ngModelChange)="tenant.selectFinancialYear($event)"
              >
                @for (fy of tenant.financialYears(); track fy.id) {
                  <option [ngValue]="fy.id">{{ fy.label }}</option>
                }
              </select>
            }

            <button
              type="button"
              (click)="showNewCompany.set(true)"
              class="ml-2 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              + New Company
            </button>
            @if (tenant.activeCompany()) {
              <a
                routerLink="/admin"
                [queryParams]="{ tab: 'company' }"
                class="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Edit Company
              </a>
              <a
                routerLink="/admin"
                [queryParams]="{ tab: 'data' }"
                class="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Import / Export
              </a>
            }
          </div>

          <div class="hidden md:flex items-center gap-3 text-[11px] text-slate-400">
            <span>Ctrl+N Invoice</span>
            <span>Ctrl+F Search</span>
          </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 p-5 overflow-y-auto">
          @if (!tenant.activeCompany()) {
            <div class="max-w-lg mx-auto mt-10 bg-white border border-slate-200 rounded-lg p-6">
              <h2 class="text-base font-semibold text-slate-900">Create your first company</h2>
              <p class="text-xs text-slate-500 mt-1">
                Sets up your Indian Chart of Accounts, 16 Voucher Types, GST slabs, and active Financial Year automatically.
              </p>
              <button
                type="button"
                (click)="showNewCompany.set(true)"
                class="mt-4 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                Create Company
              </button>
            </div>
          } @else {
            <router-outlet />
          }
        </main>
      </div>
    </div>

    <!-- New Company Modal -->
    @if (showNewCompany()) {
      <div class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
        <div class="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-slate-900">Create Company</h3>
            <button type="button" (click)="showNewCompany.set(false)" class="text-slate-400 hover:text-slate-700 text-xs">Esc</button>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-slate-600 mb-1">Code</label>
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
              <input [(ngModel)]="newCo.gstin" placeholder="27AABCS1429B1ZS" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>
          @if (companyError()) {
            <p class="text-xs text-red-600">{{ companyError() }}</p>
          }
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="showNewCompany.set(false)" class="rounded border border-slate-300 px-3 py-1.5 text-xs">Cancel</button>
            <button type="button" (click)="createCompany()" class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700">Create</button>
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

  readonly showNewCompany = signal(false);
  readonly companyError = signal('');

  newCo = { code: '', name: '', stateName: 'Maharashtra', stateCode: '27', gstin: '' };

  readonly navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [{ label: 'Dashboard', path: '/dashboard' }],
    },
    {
      label: 'Accounting',
      items: [
        { label: 'Chart of Accounts', path: '/accounting/ledgers' },
        { label: 'Vouchers & Journal', path: '/accounting/vouchers' },
        { label: 'Financial Statements', path: '/accounting/statements' },
      ],
    },
    {
      label: 'Sales & Purchases',
      items: [
        { label: 'Customers', path: '/sales/customers' },
        { label: 'Sales Invoices', path: '/sales/invoices' },
        { label: 'Suppliers', path: '/purchases/suppliers' },
        { label: 'Purchase Invoices', path: '/purchases/invoices' },
      ],
    },
    {
      label: 'Inventory & Tax',
      items: [
        { label: 'Products & Stock', path: '/inventory' },
        { label: 'GST, E-Invoice & Rules', path: '/gst' },
      ],
    },
    {
      label: 'Logistics & Finance',
      items: [
        { label: 'Transportation & Freight', path: '/transportation' },
        { label: 'Banking & Reconciliation', path: '/banking' },
      ],
    },
    {
      label: 'Operations & Admin',
      items: [
        { label: 'Payroll, Mfg, Assets & AI', path: '/operations' },
        { label: 'Users, Roles & Audit', path: '/admin' },
      ],
    },
  ];

  ngOnInit(): void {
    this.auth.loadTenantContext();
  }

  onCompanyChange(companyId: number): void {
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
    if (event.ctrlKey && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      void this.router.navigateByUrl('/sales/invoices');
    } else if (event.key === 'Escape' && this.showNewCompany()) {
      this.showNewCompany.set(false);
    }
  }
}
