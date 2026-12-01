import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-statements',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Financial Statements</h1>
          <p class="text-xs text-slate-500">Reconciled directly from posted double-entry ledger balances.</p>
        </div>
        <div class="flex gap-2">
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
          <button
            type="button"
            (click)="exportExcel()"
            class="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Export Excel
          </button>
        </div>
      </div>

      @if (tab() === 'tb' && tb(); as report) {
        <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
          <div class="px-4 py-2.5 border-b border-slate-200 flex justify-between text-xs">
            <span>As of {{ report.asOfDate }}</span>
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

      @if (tab() === 'pnl' && pnl(); as p) {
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

      @if (tab() === 'bs' && bs(); as b) {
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
export class StatementsComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly tab = signal<'tb' | 'pnl' | 'bs'>('tb');
  readonly tb = signal<any>(null);
  readonly pnl = signal<any>(null);
  readonly bs = signal<any>(null);

  ngOnInit(): void {
    this.api.getTrialBalance().subscribe({ next: (r) => this.tb.set(r) });
    this.api.getProfitLoss().subscribe({ next: (r) => this.pnl.set(r) });
    this.api.getBalanceSheet().subscribe({ next: (r) => this.bs.set(r) });
  }

  exportExcel(): void {
    this.api.downloadTrialBalanceExcel().subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'trial-balance.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
