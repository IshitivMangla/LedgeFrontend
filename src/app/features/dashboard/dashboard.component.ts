import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-5">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-lg font-semibold text-slate-900">Business Overview</h1>
          <p class="text-xs text-slate-500">Live figures reconciled from double-entry accounting, inventory, GST &amp; logistics.</p>
        </div>
        <button
          type="button"
          (click)="load()"
          class="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      @if (summary(); as s) {
        <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Total Revenue</div>
            <div class="text-base font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.totalRevenue | number:'1.2-2' }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Gross Profit</div>
            <div class="text-base font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.grossProfit | number:'1.2-2' }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Net Profit</div>
            <div class="text-base font-semibold tabular-nums mt-1" [class]="s.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'">
              ₹ {{ s.netProfit | number:'1.2-2' }}
            </div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Cash &amp; Bank</div>
            <div class="text-base font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.cashAndBankBalance | number:'1.2-2' }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Inventory Value</div>
            <div class="text-base font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.inventoryValue | number:'1.2-2' }}</div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Net GST Payable</div>
            <div class="text-sm font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.netGstPayable | number:'1.2-2' }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Low Stock Alerts</div>
            <div class="text-sm font-semibold tabular-nums mt-1" [class]="s.lowStockCount > 0 ? 'text-amber-700' : 'text-slate-900'">
              {{ s.lowStockCount }} items
            </div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Shipments In Transit</div>
            <div class="text-sm font-semibold text-slate-900 tabular-nums mt-1">{{ s.activeShipments }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Pending E-Way Bills</div>
            <div class="text-sm font-semibold text-slate-900 tabular-nums mt-1">{{ s.pendingEwayBills }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-3.5">
            <div class="text-[11px] text-slate-500">Freight Spend</div>
            <div class="text-sm font-semibold text-slate-900 tabular-nums mt-1">₹ {{ s.totalFreightSpend | number:'1.2-2' }}</div>
          </div>
        </div>
      }

      <!-- Read-only AI Financial Query Bar -->
      <div class="bg-white border border-slate-200 rounded-md p-4">
        <div class="text-xs font-semibold text-slate-800 mb-2">Ask Ledge AI (Read-Only Live Data Query)</div>
        <div class="flex gap-2">
          <input
            [(ngModel)]="question"
            (keyup.enter)="ask()"
            placeholder="e.g. What is my net profit, GST liability, low stock items, or freight spend?"
            class="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            (click)="ask()"
            class="rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            Ask
          </button>
        </div>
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
  question = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getDashboard().subscribe({
      next: (res) => this.summary.set(res),
    });
  }

  ask(): void {
    if (!this.question.trim()) return;
    this.api.askAi(this.question).subscribe({
      next: (res) => this.aiAnswer.set(res),
    });
  }
}
