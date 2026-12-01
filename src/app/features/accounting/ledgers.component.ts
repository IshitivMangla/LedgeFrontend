import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-ledgers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Chart of Accounts &amp; Ledgers</h1>
          <p class="text-xs text-slate-500">Double-entry ledger hierarchy, opening balances &amp; statements.</p>
        </div>
        <div class="flex gap-2">
          <input
            [(ngModel)]="search"
            (ngModelChange)="loadLedgers()"
            placeholder="Search ledger..."
            class="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
          />
          <button
            type="button"
            (click)="showForm.set(!showForm())"
            class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            + New Ledger
          </button>
        </div>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <div>
            <label class="block text-xs text-slate-600 mb-1">Account Group</label>
            <select [(ngModel)]="form.accountGroupId" class="w-full rounded border border-slate-300 px-2 py-1.5">
              @for (g of groups(); track g.id) {
                <option [ngValue]="g.id">{{ g.name }} ({{ g.nature }})</option>
              }
            </select>
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Code</label>
            <input [(ngModel)]="form.code" placeholder="RENT_EXP" class="w-full rounded border border-slate-300 px-2 py-1.5" />
          </div>
          <div class="col-span-2">
            <label class="block text-xs text-slate-600 mb-1">Ledger Name</label>
            <input [(ngModel)]="form.name" placeholder="Office Rent" class="w-full rounded border border-slate-300 px-2 py-1.5" />
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Opening Bal</label>
            <input type="number" [(ngModel)]="form.openingBalance" class="w-full rounded border border-slate-300 px-2 py-1.5" />
          </div>
          <div class="flex gap-2">
            <select [(ngModel)]="form.openingType" class="rounded border border-slate-300 px-2 py-1.5">
              <option value="DR">DR</option>
              <option value="CR">CR</option>
            </select>
            <button type="button" (click)="create()" class="rounded bg-blue-600 px-3 py-1.5 text-xs text-white cursor-pointer">Save</button>
          </div>
        </div>
      }

      @if (error()) {
        <div class="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{{ error() }}</div>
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
              <th class="px-3 py-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (l of ledgers(); track l.id) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2 font-mono text-[11px] text-slate-600">{{ l.code }}</td>
                <td class="px-3 py-2 font-medium text-slate-900">{{ l.name }}</td>
                <td class="px-3 py-2 text-slate-600">{{ l.accountGroup?.name }}</td>
                <td class="px-3 py-2 text-slate-500">{{ l.accountGroup?.nature }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ l.openingBalance | number:'1.2-2' }} {{ l.openingType }}</td>
                <td class="px-3 py-2 text-right">
                  <button type="button" (click)="viewStatement(l.id)" class="text-blue-600 hover:underline cursor-pointer">Statement</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (statement(); as st) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-slate-900">Ledger Statement: {{ st.ledgerName }}</h2>
            <span class="text-xs text-slate-600">
              Closing: <strong>₹ {{ st.closingBalance | number:'1.2-2' }} {{ st.closingType }}</strong>
            </span>
          </div>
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
                  <td class="px-2 py-1.5">{{ e.voucherDate }}</td>
                  <td class="px-2 py-1.5 font-mono text-[11px]">{{ e.voucherNumber }}</td>
                  <td class="px-2 py-1.5">{{ e.voucherType }}</td>
                  <td class="px-2 py-1.5 text-slate-600">{{ e.narration }}</td>
                  <td class="px-2 py-1.5 text-right tabular-nums">{{ e.debit | number:'1.2-2' }}</td>
                  <td class="px-2 py-1.5 text-right tabular-nums">{{ e.credit | number:'1.2-2' }}</td>
                  <td class="px-2 py-1.5 text-right tabular-nums">₹ {{ e.runningBalance | number:'1.2-2' }} {{ e.drCr }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class LedgersComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly groups = signal<any[]>([]);
  readonly ledgers = signal<any[]>([]);
  readonly statement = signal<any>(null);
  readonly showForm = signal(false);
  readonly error = signal('');
  search = '';

  form = { accountGroupId: 0, code: '', name: '', openingBalance: 0, openingType: 'DR' };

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

  loadLedgers(): void {
    this.api.getLedgers(this.search).subscribe({ next: (l) => this.ledgers.set(l) });
  }

  create(): void {
    this.error.set('');
    this.api.createLedger(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.form.code = '';
        this.form.name = '';
        this.form.openingBalance = 0;
        this.loadLedgers();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to create ledger'),
    });
  }

  viewStatement(ledgerId: number): void {
    this.api.getLedgerStatement(ledgerId).subscribe({ next: (s) => this.statement.set(s) });
  }
}
