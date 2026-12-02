import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ErpApiService } from '../../core/api/erp-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { TenantStore } from '../../core/tenant/tenant.store';
import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, CompanyDatePipe],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Company Settings, Data Import/Export &amp; Administration</h1>
          <p class="text-xs text-slate-500">Edit company details, branches, financial years, import/export CSV &amp; JSON, and review audit logs.</p>
        </div>
        <div class="flex gap-1.5 text-xs">
          <button
            type="button"
            (click)="tab.set('company')"
            [class]="tab() === 'company' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 font-medium cursor-pointer"
          >
            Company Info
          </button>
          <button
            type="button"
            (click)="tab.set('data')"
            [class]="tab() === 'data' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 font-medium cursor-pointer"
          >
            Import / Export (CSV &amp; JSON)
          </button>
          <button
            type="button"
            (click)="tab.set('security')"
            [class]="tab() === 'security' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 font-medium cursor-pointer"
          >
            Users, Roles &amp; Audit
          </button>
        </div>
      </div>

      <!-- TAB 1: Company Profile, Branches & Financial Years -->
      @if (tab() === 'company') {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div>
              <h2 class="text-sm font-semibold text-slate-900">Edit Company Profile</h2>
              <p class="text-[11px] text-slate-500">Code: <span class="font-mono">{{ companyForm.code }}</span></p>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span
                class="rounded px-2 py-0.5 text-[11px] font-medium"
                [class]="companyLocked() ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'"
              >
                {{ companyLocked() ? 'Locked' : 'Unlocked' }}
              </span>
              <button
                type="button"
                (click)="toggleCompanyLock()"
                class="rounded border border-slate-300 px-2.5 py-1 hover:bg-slate-50 cursor-pointer"
              >
                {{ companyLocked() ? 'Unlock Company' : 'Lock Company' }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label class="block text-slate-600 mb-1">Company Name</label>
              <input [(ngModel)]="companyForm.name" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Legal Name</label>
              <input [(ngModel)]="companyForm.legalName" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">GST Registration Type</label>
              <select [(ngModel)]="companyForm.gstRegistrationType" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                <option value="REGULAR">Regular</option>
                <option value="COMPOSITION">Composition</option>
                <option value="UNREGISTERED">Unregistered</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">GSTIN</label>
              <input [(ngModel)]="companyForm.gstin" placeholder="27AABCS1429B1ZS" class="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">PAN</label>
              <input [(ngModel)]="companyForm.pan" placeholder="AABCS1429B" class="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-slate-600 mb-1">State</label>
                <input [(ngModel)]="companyForm.stateName" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">State Code</label>
                <input [(ngModel)]="companyForm.stateCode" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Email</label>
              <input [(ngModel)]="companyForm.email" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Phone</label>
              <input [(ngModel)]="companyForm.phone" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-slate-600 mb-1">Currency</label>
                <input [(ngModel)]="companyForm.baseCurrency" class="w-full rounded border border-slate-300 px-2 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Decimals</label>
                <input type="number" min="0" max="4" [(ngModel)]="companyForm.decimalPrecision" class="w-full rounded border border-slate-300 px-2 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Date Format</label>
                <select [(ngModel)]="companyForm.dateFormat" class="w-full rounded border border-slate-300 px-1.5 py-1.5">
                  <option value="dd-MM-yyyy">dd-MM-yyyy</option>
                  <option value="yyyy-MM-dd">yyyy-MM-dd</option>
                </select>
              </div>
            </div>
            <div class="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="block text-slate-600 mb-1">Business Address</label>
                <textarea rows="2" [(ngModel)]="companyForm.businessAddress" class="w-full rounded border border-slate-300 px-2.5 py-1.5"></textarea>
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Registered Address</label>
                <textarea rows="2" [(ngModel)]="companyForm.registeredAddress" class="w-full rounded border border-slate-300 px-2.5 py-1.5"></textarea>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2">
            <div class="text-xs">
              @if (companyMsg()) {
                <span class="text-emerald-700">{{ companyMsg() }}</span>
              }
              @if (companyErr()) {
                <span class="text-red-600">{{ companyErr() }}</span>
              }
            </div>
            <button
              type="button"
              (click)="saveCompany()"
              [disabled]="companyLocked()"
              class="rounded bg-blue-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              Save Company Changes
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <!-- Branches -->
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-2.5">
            <div class="font-semibold text-slate-800">Branches ({{ branches().length }})</div>
            <div class="flex gap-1.5">
              <input [(ngModel)]="branchForm.code" placeholder="Code (BR01)" class="w-24 rounded border border-slate-300 px-2 py-1" />
              <input [(ngModel)]="branchForm.name" placeholder="Branch Name" class="flex-1 rounded border border-slate-300 px-2 py-1" />
              <button type="button" (click)="addBranch()" class="rounded border border-slate-300 px-2.5 py-1 hover:bg-slate-50 cursor-pointer">Add</button>
            </div>
            @for (b of branches(); track b.id) {
              <div class="flex justify-between py-1 border-b border-slate-100">
                <span>{{ b.name }} ({{ b.code }})</span>
                <span class="text-slate-400">{{ b.headOffice ? 'Head Office' : 'Branch' }}</span>
              </div>
            }
          </div>

          <!-- Financial Years -->
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
            <div class="font-semibold text-slate-800">Financial Years ({{ financialYears().length }})</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
              <div>
                <label class="block text-slate-600 mb-1">FY Label</label>
                <input [(ngModel)]="fyForm.label" placeholder="FY 2027-28" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Start Date</label>
                <input type="date" [(ngModel)]="fyForm.startDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">End Date</label>
                <input type="date" [(ngModel)]="fyForm.endDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
              <div class="flex justify-end">
                <button type="button" (click)="addFy()" class="w-full sm:w-auto rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">Add FY</button>
              </div>
            </div>
            @for (fy of financialYears(); track fy.id) {
              <div class="flex justify-between items-center py-1 border-b border-slate-100">
                <span>{{ fy.label }} ({{ fy.startDate | companyDate }} to {{ fy.endDate | companyDate }})</span>
                <button
                  type="button"
                  (click)="toggleFyLock(fy.id, !fy.locked)"
                  class="text-blue-600 hover:underline cursor-pointer"
                >
                  {{ fy.locked ? 'Unlock' : 'Lock' }}
                </button>
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 2: Data Import & Export (CSV / JSON) -->
      @if (tab() === 'data') {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          <!-- Import Panel -->
          <div class="lg:col-span-2 bg-white border border-slate-200 rounded-md p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-sm font-semibold text-slate-900">Import Data (CSV or JSON)</h2>
              <button type="button" (click)="loadSample()" class="text-blue-600 hover:underline cursor-pointer">
                Load Sample {{ importForm.format }} Template
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div>
                <label class="block text-slate-600 mb-1">Data Type</label>
                <select [(ngModel)]="importForm.entityType" class="w-full rounded border border-slate-300 px-2 py-1.5">
                  <option value="CUSTOMERS">Customers</option>
                  <option value="SUPPLIERS">Suppliers</option>
                  <option value="LEDGERS">Ledgers (Chart of Accounts)</option>
                  <option value="PRODUCTS">Products (Inventory)</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Format</label>
                <select [(ngModel)]="importForm.format" class="w-full rounded border border-slate-300 px-2 py-1.5">
                  <option value="CSV">CSV</option>
                  <option value="JSON">JSON</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-600 mb-1">Upload File (.csv / .json)</label>
                <input type="file" accept=".csv,.json,.txt" (change)="onFilePicked($event)" class="w-full text-[11px] text-slate-600" />
              </div>
            </div>

            <div>
              <label class="block text-slate-600 mb-1">Paste or Edit {{ importForm.format }} Content</label>
              <textarea
                rows="7"
                [(ngModel)]="importForm.content"
                placeholder="Paste CSV or JSON rows here, or click 'Load Sample Template'..."
                class="w-full rounded border border-slate-300 p-2.5 font-mono text-[11px]"
              ></textarea>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="runPreview()"
                class="rounded border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Preview &amp; Validate
              </button>
              <button
                type="button"
                (click)="runCommit()"
                [disabled]="!importForm.content.trim()"
                class="rounded bg-blue-600 px-3.5 py-1.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                Commit Valid Rows
              </button>
            </div>

            @if (importError()) {
              <div class="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">{{ importError() }}</div>
            }
            @if (commitResult(); as res) {
              <div class="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
                Imported <strong>{{ res.importedCount }}</strong> rows, skipped <strong>{{ res.skippedDuplicates }}</strong> duplicates, errors: <strong>{{ res.errorCount }}</strong>.
              </div>
            }

            @if (previewResult(); as prev) {
              <div class="border border-slate-200 rounded overflow-x-auto">
                <div class="bg-slate-50 px-3 py-2 border-b border-slate-200 flex gap-4">
                  <span>Total: <strong>{{ prev.totalRows }}</strong></span>
                  <span class="text-emerald-700">Valid: <strong>{{ prev.validCount }}</strong></span>
                  <span class="text-amber-700">Duplicates: <strong>{{ prev.duplicateCount }}</strong></span>
                  <span class="text-red-700">Errors: <strong>{{ prev.errorCount }}</strong></span>
                </div>
                <table class="w-full text-left text-[11px]">
                  <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <tr>
                      <th class="px-2 py-1.5">Row</th>
                      <th class="px-2 py-1.5">Status</th>
                      <th class="px-2 py-1.5">Data</th>
                      <th class="px-2 py-1.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (r of prev.rows; track r.rowNumber) {
                      <tr>
                        <td class="px-2 py-1.5">{{ r.rowNumber }}</td>
                        <td class="px-2 py-1.5 font-medium"
                          [class]="r.status === 'VALID' ? 'text-emerald-700' : (r.status === 'DUPLICATE' ? 'text-amber-700' : 'text-red-700')">
                          {{ r.status }}
                        </td>
                        <td class="px-2 py-1.5 font-mono truncate max-w-xs">{{ r.data | json }}</td>
                        <td class="px-2 py-1.5 text-red-600">{{ r.errors.join('; ') }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>

          <!-- Export & Backup Panel -->
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3 h-fit">
            <h2 class="text-sm font-semibold text-slate-900">Export Data &amp; Backup</h2>
            <p class="text-[11px] text-slate-500">Download master records in CSV or JSON, or export a full company JSON backup.</p>

            @for (entity of exportEntities; track entity.code) {
              <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span class="font-medium text-slate-800">{{ entity.label }}</span>
                <div class="flex gap-1.5">
                  <button type="button" (click)="downloadExport(entity.code, 'CSV')" class="rounded border border-slate-300 px-2 py-0.5 hover:bg-slate-50 cursor-pointer">CSV</button>
                  <button type="button" (click)="downloadExport(entity.code, 'JSON')" class="rounded border border-slate-300 px-2 py-0.5 hover:bg-slate-50 cursor-pointer">JSON</button>
                </div>
              </div>
            }

            <div class="pt-2">
              <button
                type="button"
                (click)="downloadExport('COMPANY_BACKUP', 'JSON')"
                class="w-full rounded bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
              >
                Download Full Company Backup (JSON)
              </button>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: Users, Roles & Audit Trail -->
      @if (tab() === 'security') {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="bg-white border border-slate-200 rounded-md p-4">
            <div class="font-semibold text-slate-800 mb-2">Users ({{ users().length }})</div>
            @for (u of users(); track u.membershipId) {
              <div class="flex justify-between py-1 border-b border-slate-100">
                <span>{{ u.fullName }} ({{ u.email }})</span>
                <span class="font-medium text-blue-700">{{ u.roleName }}</span>
              </div>
            }
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-4">
            <div class="font-semibold text-slate-800 mb-2">Available Roles ({{ roles().length }})</div>
            <div class="flex flex-wrap gap-1.5">
              @for (r of roles(); track r.id) {
                <span class="rounded bg-slate-100 px-2 py-1 text-[11px]">{{ r.name }}</span>
              }
            </div>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
          <div class="px-3 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800">Audit Trail</div>
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th class="px-3 py-2">Time</th>
                <th class="px-3 py-2">Actor</th>
                <th class="px-3 py-2">Module</th>
                <th class="px-3 py-2">Action</th>
                <th class="px-3 py-2">Summary</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (a of auditLogs(); track a.id) {
                <tr>
                  <td class="px-3 py-2 text-slate-500">{{ a.createdAt | companyDate:true }}</td>
                  <td class="px-3 py-2">{{ a.actorEmail }}</td>
                  <td class="px-3 py-2">{{ a.moduleName }}</td>
                  <td class="px-3 py-2 font-mono text-[11px]">{{ a.action }}</td>
                  <td class="px-3 py-2">{{ a.summary }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class AdminComponent implements OnInit {
  private readonly api = inject(ErpApiService);
  private readonly auth = inject(AuthService);
  private readonly tenant = inject(TenantStore);
  private readonly route = inject(ActivatedRoute);

  readonly tab = signal<'company' | 'data' | 'security'>('company');
  readonly companyLocked = signal(false);
  readonly companyMsg = signal('');
  readonly companyErr = signal('');

  readonly branches = signal<any[]>([]);
  readonly financialYears = signal<any[]>([]);
  readonly users = signal<any[]>([]);
  readonly roles = signal<any[]>([]);
  readonly auditLogs = signal<any[]>([]);

  readonly previewResult = signal<any>(null);
  readonly commitResult = signal<any>(null);
  readonly importError = signal('');

  companyForm: any = {
    code: '', name: '', legalName: '', businessAddress: '', registeredAddress: '',
    stateName: '', stateCode: '', email: '', phone: '', pan: '', gstin: '',
    gstRegistrationType: 'REGULAR', baseCurrency: 'INR', decimalPrecision: 2, dateFormat: 'dd-MM-yyyy',
  };
  branchForm = { code: '', name: '' };
  fyForm = { label: '', startDate: '2026-04-01', endDate: '2027-03-31' };

  importForm = {
    entityType: 'CUSTOMERS',
    format: 'CSV' as 'CSV' | 'JSON',
    content: '',
  };

  readonly exportEntities = [
    { code: 'CUSTOMERS', label: 'Customers' },
    { code: 'SUPPLIERS', label: 'Suppliers' },
    { code: 'LEDGERS', label: 'Ledgers (CoA)' },
    { code: 'PRODUCTS', label: 'Products (Inventory)' },
  ];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const t = params.get('tab');
      if (t === 'company' || t === 'data' || t === 'security') {
        this.tab.set(t);
      }
    });
    this.loadCompanyAndMeta();
    this.api.getCompanyUsers().subscribe({ next: (d) => this.users.set(d) });
    this.api.getRoles().subscribe({ next: (d) => this.roles.set(d) });
    this.api.getAuditLogs().subscribe({ next: (res) => this.auditLogs.set(res.content || []) });
  }

  loadCompanyAndMeta(): void {
    this.api.getCurrentCompany().subscribe({
      next: (c) => {
        this.companyLocked.set(Boolean(c.locked));
        this.companyForm = {
          code: c.code || '',
          name: c.name || '',
          legalName: c.legalName || '',
          businessAddress: c.businessAddress || '',
          registeredAddress: c.registeredAddress || '',
          stateName: c.stateName || '',
          stateCode: c.stateCode || '',
          email: c.email || '',
          phone: c.phone || '',
          pan: c.pan || '',
          gstin: c.gstin || '',
          gstRegistrationType: c.gstRegistrationType || 'REGULAR',
          baseCurrency: c.baseCurrency || 'INR',
          decimalPrecision: c.decimalPrecision ?? 2,
          dateFormat: c.dateFormat || 'dd-MM-yyyy',
        };
      },
    });
    this.api.getBranches().subscribe({ next: (b) => this.branches.set(b) });
    this.api.getFinancialYears().subscribe({ next: (f) => this.financialYears.set(f) });
  }

  saveCompany(): void {
    this.companyMsg.set('');
    this.companyErr.set('');
    this.api.updateCurrentCompany(this.companyForm).subscribe({
      next: () => {
        this.companyMsg.set('Company profile updated.');
        this.tenant.setCompanies(this.tenant.companies().map(company =>
          company.id === this.tenant.companyId()
            ? { ...company, dateFormat: this.companyForm.dateFormat }
            : company
        ));
        this.auth.loadTenantContext();
      },
      error: (err) => this.companyErr.set(err?.error?.message || 'Failed to update company'),
    });
  }

  toggleCompanyLock(): void {
    this.api.lockCurrentCompany(!this.companyLocked()).subscribe({
      next: (c) => this.companyLocked.set(Boolean(c.locked)),
    });
  }

  addBranch(): void {
    if (!this.branchForm.code || !this.branchForm.name) return;
    this.api.createBranch({
      ...this.branchForm,
      stateName: this.companyForm.stateName,
      stateCode: this.companyForm.stateCode,
    }).subscribe({
      next: () => {
        this.branchForm = { code: '', name: '' };
        this.loadCompanyAndMeta();
        this.auth.refreshCompanyMetadata();
      },
    });
  }

  addFy(): void {
    if (!this.fyForm.label || !this.fyForm.startDate || !this.fyForm.endDate) return;
    this.api.createFinancialYear(this.fyForm).subscribe({
      next: () => {
        this.fyForm = { label: '', startDate: '', endDate: '' };
        this.loadCompanyAndMeta();
        this.auth.refreshCompanyMetadata();
      },
    });
  }

  toggleFyLock(fyId: number, locked: boolean): void {
    this.api.lockFinancialYear(fyId, locked).subscribe({
      next: () => {
        this.loadCompanyAndMeta();
        this.auth.refreshCompanyMetadata();
      },
    });
  }

  loadSample(): void {
    this.importError.set('');
    this.api.getImportTemplate(this.importForm.entityType, this.importForm.format).subscribe({
      next: (text) => {
        this.importForm.content = text;
        this.previewResult.set(null);
        this.commitResult.set(null);
      },
    });
  }

  onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.json')) {
      this.importForm.format = 'JSON';
    } else if (file.name.toLowerCase().endsWith('.csv')) {
      this.importForm.format = 'CSV';
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.importForm.content = String(reader.result || '');
      this.previewResult.set(null);
      this.commitResult.set(null);
    };
    reader.readAsText(file);
  }

  runPreview(): void {
    this.importError.set('');
    this.commitResult.set(null);
    this.api.previewImport(this.importForm).subscribe({
      next: (res) => this.previewResult.set(res),
      error: (err) => this.importError.set(err?.error?.message || 'Preview failed'),
    });
  }

  runCommit(): void {
    this.importError.set('');
    this.api.commitImport(this.importForm).subscribe({
      next: (res) => {
        this.commitResult.set(res);
        this.runPreview();
      },
      error: (err) => this.importError.set(err?.error?.message || 'Import failed'),
    });
  }

  downloadExport(entity: string, format: 'CSV' | 'JSON'): void {
    this.api.exportData(entity, format).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${entity.toLowerCase()}.${format.toLowerCase()}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
