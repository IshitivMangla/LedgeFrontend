import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent, UiIconName } from '../../shared/ui/ui-icon.component';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, UiIconComponent],
  template: `
    <div class="space-y-5">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-lg font-semibold text-slate-900">Business Overview</h1>
          <p class="text-xs text-slate-500">Financial performance and operating balances for the selected company.</p>
        </div>
        <button
          type="button"
          (click)="load()" [disabled]="busy()"
          class="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          {{ busy() ? 'Refreshing...' : 'Refresh' }}
        </button>
      </div>

      @if (summaryError()) { <p role="alert" class="text-red-700">{{ summaryError() }}</p> }
      @if (summary(); as s) {
        <div class="performance-grid">
          @for (m of financial; track m.key) {
            <a [routerLink]="m.path" class="metric" [class.primary-metric]="m.key === 'totalRevenue'">
              <span class="metric-label"><app-icon [name]="m.icon" cls="w-4 h-4" />{{ m.label }}</span>
              <strong>{{ s[m.key] | currency:'INR':'symbol':'1.2-2' }}</strong>
            </a>
          }
        </div>
        <section class="register-panel">
          <h2>Operating balances</h2>
          @for (m of operating; track m.key) {
            <a [routerLink]="m.path" class="register-row"><span>{{ m.label }}</span>
              <strong>{{ m.money ? (s[m.key] | currency:'INR':'symbol':'1.2-2') : (s[m.key] | number) }}</strong>
              <span aria-hidden="true">&rsaquo;</span></a>
          }
        </section>
      }
      
      <div class="bg-white border border-slate-200 rounded-md p-4">
        <div class="text-xs font-semibold text-slate-800 mb-2">Ask about your accounts</div>
        <div class="flex gap-2">
          <input
            aria-label="Accounting question" [(ngModel)]="question"
            (keyup.enter)="ask()"
            placeholder="e.g. What is my net profit, GST liability, low stock items, or freight spend?"
            class="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            (click)="ask()" [disabled]="asking() || !question.trim()"
            class="rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            {{ asking() ? 'Checking...' : 'Ask' }}
          </button>
        </div>
        @if (askError()) { <p role="alert" class="text-red-700 mt-2">{{ askError() }}</p> }
        @if (aiAnswer(); as ans) {
          <div class="mt-3 rounded bg-slate-50 border border-slate-200 p-3 text-xs text-slate-800">
            <div>{{ ans.answer }}</div>
            <div class="text-[11px] text-slate-400 mt-1">Sources: {{ ans.sources.join(', ') }}</div>
          </div>
        }
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly summary = signal<any>(null);
  readonly aiAnswer = signal<{ answer: string; sources: string[] } | null>(null);
  readonly financial: { label: string; key: string; path: string; icon: UiIconName }[] = [
    { label: 'Total revenue', key: 'totalRevenue', path: '/accounting/statements', icon: 'statement' },
    { label: 'Gross profit', key: 'grossProfit', path: '/accounting/statements', icon: 'ledger' },
    { label: 'Net profit', key: 'netProfit', path: '/accounting/statements', icon: 'receipt' },
    { label: 'Cash & bank', key: 'cashAndBankBalance', path: '/banking', icon: 'bank' },
    { label: 'Inventory value', key: 'inventoryValue', path: '/inventory', icon: 'box' },
  ];
  readonly operating = [
    { label: 'Net GST payable', key: 'netGstPayable', path: '/gst', money: true },
    { label: 'Low stock items', key: 'lowStockCount', path: '/inventory', money: false },
    { label: 'Shipments in transit', key: 'activeShipments', path: '/transportation', money: false },
    { label: 'Pending e-way bills', key: 'pendingEwayBills', path: '/transportation', money: false },
    { label: 'Freight spend', key: 'totalFreightSpend', path: '/transportation', money: true },
  ];
  readonly busy = signal(false);
  readonly asking = signal(false);
  readonly summaryError = signal('');
  readonly askError = signal('');
  question = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.busy.set(true);
    this.summaryError.set('');
    this.api.getDashboard().subscribe({
      next: res => { this.summary.set(res); this.busy.set(false); },
      error: () => { this.summaryError.set('Could not refresh balances. Use Refresh to try again.'); this.busy.set(false); },
    });
  }

  ask(): void {
    if (!this.question.trim() || this.asking()) return;
    this.asking.set(true);
    this.askError.set('');
    this.aiAnswer.set(null);
    this.api.askAi(this.question).subscribe({
      next: res => { this.aiAnswer.set(res); this.asking.set(false); },
      error: () => { this.askError.set('Could not retrieve an answer. Please try again.'); this.asking.set(false); },
    });
  }
}
