import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { TenantStore } from '../../core/tenant/tenant.store';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-statements',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Financial Statements</h1>
          <p class="text-xs text-slate-500">Reconciled directly from posted double-entry ledger balances.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-1.5 text-xs">
            <label for="report-date" class="text-slate-500">{{ tab() === 'day' ? 'Posting date' : 'As of' }}</label>
            <input type="date" id="report-date" [min]="tenant.activeFy()?.startDate || ''" [max]="tenant.activeFy()?.endDate || ''" [ngModel]="asOfDate()" (ngModelChange)="asOfDate.set($event)" class="rounded border border-slate-300 px-2 py-1" />
          </div>
          <button
            type="button"
            (click)="tab.set('tb')"
            [class]="tab() === 'tb' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            Trial Balance
          </button>
          <button
            type="button"
            (click)="tab.set('pnl')"
            [class]="tab() === 'pnl' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            Profit &amp; Loss
          </button>
          <button
            type="button"
            (click)="tab.set('bs')"
            [class]="tab() === 'bs' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'"
            class="rounded px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            Balance Sheet
          </button>
          <button type="button" (click)="tab.set('day')" class="rounded px-3 py-1.5 text-xs font-medium cursor-pointer"
            [class]="tab() === 'day' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-300'">Day Book</button>
          @if (tab() === 'tb' && report()) {
          <button
            type="button"
            [disabled]="exporting()"
            (click)="exportExcel()"
            class="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <app-icon name="pdf" cls="w-3.5 h-3.5" />
            <span>{{ exporting() ? 'Exporting...' : 'Export Excel' }}</span>
          </button>
          }
        </div>
      </div>

      @if (loading()) { <p role="status">Loading report...</p> }
      @if (error()) { <div role="alert" class="rounded border border-red-200 bg-white p-3 text-sm">{{ error() }}
        <button type="button" class="underline ml-2" (click)="retry()">Retry</button></div> }
      @if (tab() === 'day' && report()) {
        <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
          <div class="flex flex-wrap justify-between items-center gap-2 p-3">
            <h2 class="font-semibold">Posted vouchers</h2>
            <input type="search" aria-label="Search posted vouchers" placeholder="Search number or narration"
              [ngModel]="query()" (ngModelChange)="query.set($event)" class="border border-slate-300 rounded px-3">
          </div>
          <table class="w-full text-left text-xs"><thead class="bg-slate-50"><tr>
            <th class="p-3">Voucher</th><th class="p-3">Narration</th><th class="p-3 text-right">Debit</th><th class="p-3 text-right">Credit</th>
          </tr></thead><tbody class="divide-y divide-slate-100">
          @for (v of filteredVouchers(); track v.id) {
            <tr><td class="p-3 font-medium">
              <button type="button" class="text-blue-700 underline" [attr.aria-expanded]="expandedVoucher() === v.id"
                (click)="expandedVoucher.set(expandedVoucher() === v.id ? null : v.id)">{{ v.voucherNumber }}</button></td><td class="p-3">{{ v.narration || '\u2014' }}</td>
            <td class="p-3 text-right">{{ v.totalDebit | number:'1.2-2' }}</td><td class="p-3 text-right">{{ v.totalCredit | number:'1.2-2' }}</td></tr>
            @if (expandedVoucher() === v.id) {
              @for (line of v.lines; track line.id) {
                <tr class="bg-slate-50"><td class="py-2 pl-6">{{ line.ledger?.name }}</td>
                  <td class="px-3">{{ line.narration }}</td>
                  <td class="px-3 text-right">{{ line.debitAmount | number:'1.2-2' }}</td>
                  <td class="px-3 text-right">{{ line.creditAmount | number:'1.2-2' }}</td></tr>
              }
            }
          } @empty { <tr><td colspan="4" class="p-4">{{ query().trim() ? 'No matching vouchers.' : 'No posted vouchers on this date.' }}</td></tr> }
          </tbody></table>
        </div>
      }
      @if (tab() === 'tb' && report(); as report) {
        <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
          <div class="px-4 py-2.5 border-b border-slate-200 flex justify-between text-xs">
            <span>As of {{ report.asOfDate | companyDate }}</span>
            <span [class]="report.balanced ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'">
              {{ report.balanced ? 'Reconciled (Dr = Cr)' : 'Out of balance' }}
            </span>
          </div>
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th class="px-3 py-2">Ledger</th>
                <th class="px-3 py-2">Group</th>
                <th class="px-3 py-2 text-right">Closing Debit</th>
                <th class="px-3 py-2 text-right">Closing Credit</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (r of report.rows; track r.ledgerId) {
                <tr>
                  <td class="px-3 py-2 font-medium text-slate-900">{{ r.ledgerName }}</td>
                  <td class="px-3 py-2 text-slate-500">{{ r.groupName }}</td>
                  <td class="px-3 py-2 text-right tabular-nums">{{ r.closingDebit | number:'1.2-2' }}</td>
                  <td class="px-3 py-2 text-right tabular-nums">{{ r.closingCredit | number:'1.2-2' }}</td>
                </tr>
              }
            </tbody>
            <tfoot class="bg-slate-50 border-t border-slate-200 font-semibold">
              <tr>
                <td colspan="2" class="px-3 py-2">Total</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ report.totalClosingDebit | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ report.totalClosingCredit | number:'1.2-2' }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      }

      @if (tab() === 'pnl' && report(); as p) {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-2 text-xs">
            <h2 class="text-sm font-semibold text-slate-900">Expenses</h2>
            @for (item of p.directExpenses; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }} (Direct)</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
            @for (item of p.indirectExpenses; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }}</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-2 text-xs">
            <h2 class="text-sm font-semibold text-slate-900">Income</h2>
            @for (item of p.directIncomes; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }} (Direct)</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
            @for (item of p.indirectIncomes; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }}</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
            <div class="pt-3 border-t border-slate-200 flex justify-between font-semibold">
              <span>Gross Profit</span><span class="tabular-nums">₹ {{ p.grossProfit | number:'1.2-2' }}</span>
            </div>
            <div class="flex justify-between font-semibold text-sm">
              <span>Net Profit</span><span class="tabular-nums">₹ {{ p.netProfit | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>
      }

      @if (tab() === 'bs' && report(); as b) {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-2 text-xs">
            <h2 class="text-sm font-semibold text-slate-900">Liabilities &amp; Capital</h2>
            @for (item of b.liabilitiesAndCapital; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }}</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
            <div class="pt-2 border-t border-slate-200 flex justify-between font-semibold">
              <span>Total Liabilities &amp; Capital</span>
              <span class="tabular-nums">₹ {{ b.totalLiabilitiesAndCapital | number:'1.2-2' }}</span>
            </div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-2 text-xs">
            <h2 class="text-sm font-semibold text-slate-900">Assets</h2>
            @for (item of b.assets; track $index) {
              <div class="flex justify-between"><span>{{ item.ledgerName }}</span><span class="tabular-nums">₹ {{ item.amount | number:'1.2-2' }}</span></div>
            }
            <div class="pt-2 border-t border-slate-200 flex justify-between font-semibold">
              <span>Total Assets</span>
              <span class="tabular-nums">₹ {{ b.totalAssets | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class StatementsComponent {
  private readonly api = inject(ErpApiService);
  readonly tenant = inject(TenantStore);
  readonly tab = signal<'tb' | 'pnl' | 'bs' | 'day'>('tb');
  readonly report = signal<any>(null);
  readonly expandedVoucher = signal<number | null>(null);
  readonly query = signal('');
  readonly loading = signal(false);
  readonly exporting = signal(false);
  readonly error = signal('');
  private readonly revision = signal(0);
  readonly asOfDate = signal(this.initialDate());
  readonly filteredVouchers = computed(() => {
    const term = this.query().trim().toLowerCase();
    const rows = this.report();
    return Array.isArray(rows) ? rows.filter(row =>
      [row.voucherNumber, row.narration].some(value => value?.toLowerCase().includes(term))) : [];
  });

  private initialDate(): string {
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const fy = this.tenant.activeFy();
    if (!fy) return today;
    return today < fy.startDate ? fy.startDate : today > fy.endDate ? fy.endDate : today;
  }

  constructor() {
    effect(onCleanup => {
      this.revision();
      const date = this.asOfDate();
      const fy = this.tenant.activeFy();
      this.expandedVoucher.set(null);
      this.report.set(null);
      this.loading.set(false);
      this.error.set('');
      if (!date || (fy && (date < fy.startDate || date > fy.endDate))) {
        this.error.set('Choose a date within the selected financial year.');
        return;
      }
      const requests = {
        tb: () => this.api.getTrialBalance(date),
        pnl: () => this.api.getProfitLoss(date),
        bs: () => this.api.getBalanceSheet(date),
        day: () => this.api.getDayBook(date),
      };
      this.loading.set(true);
      const sub = requests[this.tab()]().subscribe({
        next: result => { this.report.set(result); this.loading.set(false); },
        error: () => { this.error.set('Could not load the report.'); this.loading.set(false); },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  retry(): void {
    this.revision.update(value => value + 1);
  }

  exportExcel(): void {
    const date = this.asOfDate();
    this.exporting.set(true);
    this.api.downloadTrialBalanceExcel(date).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'trial-balance-' + date + '.xlsx';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.exporting.set(false);
      },
      error: () => { this.exporting.set(false); this.error.set('Could not export the trial balance.'); },
    });
  }
}
