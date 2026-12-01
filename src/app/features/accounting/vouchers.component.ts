import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-vouchers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Vouchers &amp; Journal Entries</h1>
          <p class="text-xs text-slate-500">All 16 voucher types with strict double-entry validation and reversal support.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          + New Voucher
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label class="block text-xs text-slate-600 mb-1">Voucher Type</label>
              <select [(ngModel)]="form.voucherTypeCode" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @for (vt of voucherTypes(); track vt.id) {
                  <option [value]="vt.code">{{ vt.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">Date</label>
              <input type="date" [(ngModel)]="form.voucherDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs text-slate-600 mb-1">Narration</label>
              <input [(ngModel)]="form.narration" placeholder="Narration" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-hidden">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Ledger</th>
                  <th class="px-2.5 py-1.5 text-right w-36">Debit (₹)</th>
                  <th class="px-2.5 py-1.5 text-right w-36">Credit (₹)</th>
                  <th class="px-2.5 py-1.5 w-16"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (line of form.lines; track $index) {
                  <tr>
                    <td class="px-2 py-1.5">
                      <select [(ngModel)]="line.ledgerId" class="w-full rounded border border-slate-300 px-2 py-1">
                        @for (l of ledgers(); track l.id) {
                          <option [ngValue]="l.id">{{ l.name }} ({{ l.code }})</option>
                        }
                      </select>
                    </td>
                    <td class="px-2 py-1.5">
                      <input type="number" min="0" step="0.01" [(ngModel)]="line.debitAmount" class="w-full text-right rounded border border-slate-300 px-2 py-1" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input type="number" min="0" step="0.01" [(ngModel)]="line.creditAmount" class="w-full text-right rounded border border-slate-300 px-2 py-1" />
                    </td>
                    <td class="px-2 py-1.5 text-center">
                      @if (form.lines.length > 2) {
                        <button type="button" (click)="removeLine($index)" class="text-red-600 text-xs">Del</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex items-center justify-between text-xs">
            <button type="button" (click)="addLine()" class="text-blue-600 hover:underline cursor-pointer">+ Add Line</button>
            <div class="flex items-center gap-4">
              <span class="tabular-nums">Total Dr: <strong>₹ {{ totalDebit() | number:'1.2-2' }}</strong></span>
              <span class="tabular-nums">Total Cr: <strong>₹ {{ totalCredit() | number:'1.2-2' }}</strong></span>
              <button
                type="button"
                (click)="submit()"
                class="rounded bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                Post Voucher
              </button>
            </div>
          </div>
          @if (error()) {
            <p class="text-xs text-red-600">{{ error() }}</p>
          }
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Date</th>
              <th class="px-3 py-2">Voucher #</th>
              <th class="px-3 py-2">Type</th>
              <th class="px-3 py-2">Narration</th>
              <th class="px-3 py-2">Status</th>
              <th class="px-3 py-2 text-right">Amount</th>
              <th class="px-3 py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (v of vouchers(); track v.id) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2">{{ v.voucherDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px] font-medium">{{ v.voucherNumber }}</td>
                <td class="px-3 py-2">{{ v.voucherType?.name }}</td>
                <td class="px-3 py-2 text-slate-600">{{ v.narration }}</td>
                <td class="px-3 py-2">
                  <span class="rounded px-1.5 py-0.5 text-[11px] bg-slate-100 text-slate-700">{{ v.status }}</span>
                </td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ v.totalDebit | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right">
                  @if (v.status === 'POSTED') {
                    <button type="button" (click)="reverse(v.id)" class="text-amber-700 hover:underline cursor-pointer">Reverse</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class VouchersComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly voucherTypes = signal<any[]>([]);
  readonly ledgers = signal<any[]>([]);
  readonly vouchers = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly error = signal('');

  form = {
    voucherTypeCode: 'JOURNAL',
    voucherDate: new Date().toISOString().slice(0, 10),
    narration: '',
    postImmediately: true,
    lines: [
      { ledgerId: 0, debitAmount: 0, creditAmount: 0 },
      { ledgerId: 0, debitAmount: 0, creditAmount: 0 },
    ],
  };

  ngOnInit(): void {
    this.api.getVoucherTypes().subscribe({ next: (t) => this.voucherTypes.set(t) });
    this.api.getLedgers().subscribe({
      next: (l) => {
        this.ledgers.set(l);
        if (l.length >= 2) {
          this.form.lines[0].ledgerId = l[0].id;
          this.form.lines[1].ledgerId = l[1].id;
        }
      },
    });
    this.loadVouchers();
  }

  loadVouchers(): void {
    this.api.getVouchers().subscribe({ next: (res) => this.vouchers.set(res.content || []) });
  }

  addLine(): void {
    this.form.lines.push({ ledgerId: this.ledgers()[0]?.id ?? 0, debitAmount: 0, creditAmount: 0 });
  }

  removeLine(idx: number): void {
    this.form.lines.splice(idx, 1);
  }

  totalDebit(): number {
    return this.form.lines.reduce((sum, l) => sum + Number(l.debitAmount || 0), 0);
  }

  totalCredit(): number {
    return this.form.lines.reduce((sum, l) => sum + Number(l.creditAmount || 0), 0);
  }

  submit(): void {
    this.error.set('');
    this.api.createVoucher(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.loadVouchers();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to post voucher'),
    });
  }

  reverse(id: number): void {
    this.api.reverseVoucher(id).subscribe({ next: () => this.loadVouchers() });
  }
}
