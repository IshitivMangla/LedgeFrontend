import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-vouchers',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Vouchers &amp; Journal Entries</h1>
          <p class="text-xs text-slate-500">All 16 voucher types with strict double-entry validation and reversal support.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          <app-icon name="plus" cls="w-3.5 h-3.5" />
          <span>New Voucher</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div>
              <label class="block text-slate-600 mb-1">Voucher Type</label>
              <select [(ngModel)]="form.voucherTypeCode" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @if (voucherTypes().length === 0) {
                  <option value="JOURNAL">Journal</option>
                }
                @for (vt of voucherTypes(); track vt.id) {
                  <option [value]="vt.code">{{ vt.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Voucher Date</label>
              <input type="date" [(ngModel)]="form.voucherDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Narration</label>
              <input [(ngModel)]="form.narration" placeholder="Narration" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-x-auto">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Ledger</th>
                  <th class="px-2.5 py-1.5 text-right w-36">Debit (₹)</th>
                  <th class="px-2.5 py-1.5 text-right w-36">Credit (₹)</th>
                  <th class="px-2.5 py-1.5 w-14 text-center">Del</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (line of form.lines; track $index) {
                  <tr>
                    <td class="px-2 py-1.5 min-w-[200px]">
                      <select [(ngModel)]="line.ledgerId" class="w-full rounded border border-slate-300 px-2 py-1">
                        @if (ledgers().length === 0) {
                          <option [ngValue]="0">-- No ledgers loaded --</option>
                        }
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
                        <button type="button" (click)="removeLine($index)" class="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer" title="Remove row">
                          <app-icon name="trash" cls="w-3.5 h-3.5" />
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button type="button" (click)="addLine()" class="inline-flex items-center gap-1 text-blue-600 hover:underline cursor-pointer">
              <app-icon name="plus" cls="w-3.5 h-3.5" />
              <span>Add Line</span>
            </button>
            <div class="flex flex-wrap items-center gap-4">
              <span class="tabular-nums">Total Dr: <strong>₹ {{ totalDebit() | number:'1.2-2' }}</strong></span>
              <span class="tabular-nums">Total Cr: <strong>₹ {{ totalCredit() | number:'1.2-2' }}</strong></span>
              <button
                type="button"
                (click)="submit()"
                class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                <app-icon name="check" cls="w-3.5 h-3.5" />
                <span>Post Voucher</span>
              </button>
            </div>
          </div>
          @if (error()) {
            <p class="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{{ error() }}</p>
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
                <td class="px-3 py-2 whitespace-nowrap">{{ v.voucherDate | companyDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px] font-medium">{{ v.voucherNumber }}</td>
                <td class="px-3 py-2">{{ v.voucherType?.name }}</td>
                <td class="px-3 py-2 text-slate-600">{{ v.narration }}</td>
                <td class="px-3 py-2">
                  <span class="rounded px-1.5 py-0.5 text-[11px] bg-slate-100 text-slate-700">{{ v.status }}</span>
                </td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ v.totalDebit | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right">
                  @if (v.status === 'POSTED') {
                    <button
                      type="button"
                      (click)="reverse(v.id)"
                      class="inline-flex items-center gap-1 rounded border border-amber-200 bg-white px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-50 cursor-pointer"
                      title="Create reversal voucher"
                    >
                      <app-icon name="refresh" cls="w-3.5 h-3.5" />
                      <span>Reverse</span>
                    </button>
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
