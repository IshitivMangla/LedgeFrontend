import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';
import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-ledgers',
  standalone: true,
  imports: [CommonModule, FormsModule, UiIconComponent, CompanyDatePipe],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Chart of Accounts &amp; Ledgers</h1>
          <p class="text-xs text-slate-500">Double-entry ledger hierarchy, opening balances &amp; statements.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input
            [(ngModel)]="search"
            (ngModelChange)="loadLedgers($event)"
            placeholder="Search ledger..."
            class="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs min-w-[180px]"
          />
          <button
            type="button"
            (click)="openNew()"
            class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            <app-icon name="plus" cls="w-3.5 h-3.5" />
            <span>New Ledger</span>
          </button>
        </div>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-xs font-semibold text-slate-800">
              {{ editingId() ? 'Edit Ledger' : 'Create Ledger' }}
            </h2>
            <button type="button" (click)="closeForm()" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close">
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 text-xs">
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Account Group</label>
              <select [(ngModel)]="form.accountGroupId" [disabled]="editingId() !== null" class="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-100">
                @if (groups().length === 0) {
                  <option [ngValue]="0">-- Loading groups --</option>
                }
                @for (g of groups(); track g.id) {
                  <option [ngValue]="g.id">{{ g.name }} ({{ g.nature }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Code</label>
              <input [(ngModel)]="form.code" [disabled]="editingId() !== null" placeholder="RENT_EXP" class="w-full rounded border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-100" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Ledger Name</label>
              <input [(ngModel)]="form.name" placeholder="Office Rent" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Credit Days</label>
              <input type="number" min="0" [(ngModel)]="form.creditDays" placeholder="30" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Opening Balance</label>
              <input type="number" min="0" step="0.0001" [(ngModel)]="form.openingBalance" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Dr / Cr</label>
              <select [(ngModel)]="form.openingType" class="w-full rounded border border-slate-300 px-2 py-1.5">
                <option value="DR">DR</option>
                <option value="CR">CR</option>
              </select>
            </div>
            <div class="sm:col-span-2 md:col-span-4">
              <label class="block text-slate-600 mb-1">Description / Alias</label>
              <input [(ngModel)]="form.description" placeholder="Optional notes" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-1">
            <button type="button" (click)="closeForm()" class="rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="button" (click)="save()" [disabled]="saving()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">
              <app-icon name="check" cls="w-3.5 h-3.5" />
              <span>{{ editingId() ? 'Update Ledger' : 'Save Ledger' }}</span>
            </button>
          </div>
        </div>
      }

      @if (error()) {
        <div class="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{{ error() }}</div>
      }

      @if (listError()) { <p role="alert" class="text-red-700">{{ listError() }} <button type="button" class="underline" (click)="loadLedgers()">Retry</button></p> }
      @if (statementLoading()) { <p role="status" class="text-sm text-slate-600">Loading ledger statement...</p> }
      @if (statementError()) { <div role="alert" class="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{{ statementError() }}</div> }

      @if (statement(); as st) {
        <div id="ledger-statement" tabindex="-1" class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-slate-900">Ledger Statement: {{ st.ledgerName }}</h2>
            <div class="flex items-center gap-3 text-xs">
              <span class="text-slate-600">
                Opening: <strong>{{ st.openingBalance | number:'1.2-4' }} {{ st.openingType }}</strong> ? Closing: <strong>₹ {{ st.closingBalance | number:'1.2-4' }} {{ st.closingType }}</strong>
              </span>
              <button type="button" (click)="statement.set(null)" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close statement">
                <app-icon name="x" cls="w-4 h-4" />
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2 py-1.5">Date</th>
                  <th class="px-2 py-1.5">Voucher</th>
                  <th class="px-2 py-1.5">Type</th>
                  <th class="px-2 py-1.5">Narration</th>
                  <th class="px-2 py-1.5 text-right">Debit</th>
                  <th class="px-2 py-1.5 text-right">Credit</th>
                  <th class="px-2 py-1.5 text-right">Balance</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (e of st.entries; track $index) {
                  <tr>
                    <td class="px-2 py-1.5 whitespace-nowrap">{{ e.voucherDate | companyDate }}</td>
                    <td class="px-2 py-1.5 font-mono text-[11px]">{{ e.voucherNumber }}</td>
                    <td class="px-2 py-1.5">{{ e.voucherType }}</td>
                    <td class="px-2 py-1.5 text-slate-600">{{ e.narration }}</td>
                    <td class="px-2 py-1.5 text-right tabular-nums">{{ e.debit | number:'1.2-4' }}</td>
                    <td class="px-2 py-1.5 text-right tabular-nums">{{ e.credit | number:'1.2-4' }}</td>
                    <td class="px-2 py-1.5 text-right tabular-nums">₹ {{ e.runningBalance | number:'1.2-4' }} {{ e.drCr }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="px-2 py-4 text-slate-500">No posted activity for this ledger in the selected financial year.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2 font-medium">Code</th>
              <th class="px-3 py-2 font-medium">Ledger Name</th>
              <th class="px-3 py-2 font-medium">Account Group</th>
              <th class="px-3 py-2 font-medium">Nature</th>
              <th class="px-3 py-2 font-medium text-right">Opening Balance</th>
              <th class="px-3 py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (l of ledgers(); track l.id) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2 font-mono text-[11px] text-slate-600">{{ l.code }}</td>
                <td class="px-3 py-2 font-medium text-slate-900">{{ l.name }}</td>
                <td class="px-3 py-2 text-slate-600">{{ l.accountGroup?.name }}</td>
                <td class="px-3 py-2 text-slate-500">{{ l.accountGroup?.nature }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ l.openingBalance | number:'1.2-4' }} {{ l.openingType }}</td>
                <td class="px-3 py-2 text-right whitespace-nowrap">
                  <div class="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      (click)="startEdit(l)"
                      class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Edit Ledger"
                    >
                      <app-icon name="edit" cls="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      (click)="viewStatement(l.id)"
                      class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
                      title="View Statement"
                    >
                      <app-icon name="voucher" cls="w-3.5 h-3.5" />
                      <span>Statement</span>
                    </button>
                    @if (!l.systemLedger) {
                      <button
                        type="button"
                        (click)="remove(l.id)"
                        class="inline-flex items-center rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete unused ledger"
                      >
                        <app-icon name="trash" cls="w-3.5 h-3.5" />
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>


    </div>
  `,
})
export class LedgersComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  private readonly destroyRef = inject(DestroyRef);
  private listRequest?: Subscription;
  private statementRequest?: Subscription;
  readonly saving = signal(false);

  readonly groups = signal<any[]>([]);
  readonly ledgers = signal<any[]>([]);
  readonly statement = signal<any>(null);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');
  readonly listError = signal('');
  readonly statementLoading = signal(false);
  readonly statementError = signal('');
  search = '';

  form: any = this.blankForm();

  ngOnInit(): void {
    this.api.getAccountGroups().subscribe({
      next: (g) => {
        this.groups.set(g);
        if (g.length > 0 && !this.form.accountGroupId) {
          this.form.accountGroupId = g[0].id;
        }
      },
    });
    this.loadLedgers();
  }

  loadLedgers(search = this.search): void {
    this.listRequest?.unsubscribe();
    this.listError.set('');
    this.listRequest = this.api.getLedgers(search).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ledgers => this.ledgers.set(ledgers),
      error: err => this.listError.set(err?.error?.message || 'Could not load the chart of accounts.'),
    });
  }

  openNew(): void {
    this.editingId.set(null);
    this.error.set('');
    this.form = this.blankForm();
    this.showForm.set(true);
  }

  startEdit(l: any): void {
    this.editingId.set(l.id);
    this.error.set('');
    this.form = {
      accountGroupId: l.accountGroup?.id ?? 0,
      code: l.code || '',
      name: l.name || '',
      alias: l.alias || '',
      description: l.description || '',
      creditLimit: l.creditLimit ?? null,
      creditDays: l.creditDays ?? null,
      openingBalance: l.openingBalance ?? 0,
      openingType: l.openingType || 'DR',
    };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save(): void {
    if (this.saving()) return;
    this.error.set('');
    if (this.form.openingBalance == null) {
      this.error.set('Enter an opening balance. Use zero for a ledger with no opening balance.');
      return;
    }
    const id = this.editingId();
    const req$ = id
      ? this.api.updateLedger(id, {
          name: this.form.name,
          alias: this.form.alias || null,
          description: this.form.description || null,
          creditLimit: this.form.creditLimit,
          creditDays: this.form.creditDays,
          openingBalance: this.form.openingBalance,
          openingType: this.form.openingType,
        })
      : this.api.createLedger(this.form);
    this.saving.set(true);
    req$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        if (id != null && this.statement()?.ledgerId === id) this.viewStatement(id);
        this.closeForm();
        this.loadLedgers();
      },
      error: err => {
        this.saving.set(false);
        this.error.set(err?.error?.fieldErrors?.openingBalance || err?.error?.message || 'Failed to save ledger');
      },
    });
  }

  remove(id: number): void {
    this.error.set('');
    this.api.deleteLedger(id).subscribe({
      next: () => this.loadLedgers(),
      error: (err) => this.error.set(err?.error?.message || 'Cannot delete ledger'),
    });
  }

  viewStatement(ledgerId: number): void {
    this.statementRequest?.unsubscribe();
    this.statement.set(null);
    this.statementError.set('');
    this.statementLoading.set(true);
    this.statementRequest = this.api.getLedgerStatement(ledgerId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        this.statement.set(result);
        this.statementLoading.set(false);
        requestAnimationFrame(() => document.getElementById('ledger-statement')?.focus());
      },
      error: err => {
        this.statementLoading.set(false);
        this.statementError.set(err?.error?.message || 'Could not load this ledger statement.');
      },
    });
  }

  private blankForm() {
    return {
      accountGroupId: this.groups()[0]?.id ?? 0,
      code: '',
      name: '',
      alias: '',
      description: '',
      creditLimit: null,
      creditDays: null,
      openingBalance: 0,
      openingType: 'DR',
    };
  }
}
