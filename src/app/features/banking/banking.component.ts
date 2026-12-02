import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-banking',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div>
        <h1 class="text-base font-semibold text-slate-900">Banking, Receipts &amp; Payments</h1>
        <p class="text-xs text-slate-500">Linked bank ledgers, customer receipts, supplier payments &amp; reconciliation.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="font-semibold text-slate-800">Add Bank Account</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-slate-600 mb-1">Account Name</label>
              <input [(ngModel)]="acctForm.accountName" placeholder="HDFC Current A/c" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Bank Name</label>
              <input [(ngModel)]="acctForm.bankName" placeholder="HDFC Bank" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Account #</label>
              <input [(ngModel)]="acctForm.accountNumber" placeholder="50200012345678" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">IFSC</label>
              <input [(ngModel)]="acctForm.ifscCode" placeholder="HDFC0000123" class="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono" />
            </div>
          </div>
          <button type="button" (click)="addAccount()" class="rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">Save Bank Account</button>

          <div class="pt-2 border-t border-slate-100 space-y-1">
            @for (b of accounts(); track b.id) {
              <div class="flex justify-between py-0.5"><span>{{ b.accountName }} ({{ b.bankName }})</span><span class="font-mono text-[11px]">{{ b.accountNumber }}</span></div>
            }
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="font-semibold text-slate-800">Record Receipt / Payment</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-slate-600 mb-1">Voucher Type</label>
              <select [(ngModel)]="txType" class="w-full rounded border border-slate-300 px-2 py-1.5">
                <option value="RECEIPT">Receipt (Money In)</option>
                <option value="PAYMENT">Payment (Money Out)</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Bank / Cash Account</label>
              <select [(ngModel)]="txForm.bankAccountId" class="w-full rounded border border-slate-300 px-2 py-1.5">
                <option [ngValue]="null">Cash-in-Hand</option>
                @for (b of accounts(); track b.id) {
                  <option [ngValue]="b.id">{{ b.accountName }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Party / Ledger</label>
              <select [(ngModel)]="txForm.partyLedgerId" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @if (ledgers().length === 0) {
                  <option [ngValue]="0">-- Loading ledgers --</option>
                }
                @for (l of ledgers(); track l.id) {
                  <option [ngValue]="l.id">{{ l.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Amount (₹)</label>
              <input type="number" min="0" step="0.01" [(ngModel)]="txForm.amount" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Date</label>
              <input type="date" [(ngModel)]="txForm.date" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">UTR / Cheque #</label>
              <input [(ngModel)]="txForm.referenceNo" placeholder="UTR / Ref #" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>
          <button type="button" (click)="postTx()" class="rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">Post Voucher</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div class="bg-white border border-slate-200 rounded-md p-3">
          <div class="font-semibold mb-2">Recent Receipts</div>
          @for (r of receipts(); track r.id) {
            <div class="flex justify-between py-1 border-b border-slate-100"><span>{{ r.receiptDate | companyDate }} ({{ r.paymentMode }})</span><span class="tabular-nums font-medium">₹ {{ r.amount | number:'1.2-2' }}</span></div>
          }
        </div>
        <div class="bg-white border border-slate-200 rounded-md p-3">
          <div class="font-semibold mb-2">Recent Payments</div>
          @for (p of payments(); track p.id) {
            <div class="flex justify-between py-1 border-b border-slate-100"><span>{{ p.paymentDate | companyDate }} ({{ p.paymentMode }})</span><span class="tabular-nums font-medium">₹ {{ p.amount | number:'1.2-2' }}</span></div>
          }
        </div>
      </div>
    </div>
  `,
})
export class BankingComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly accounts = signal<any[]>([]);
  readonly ledgers = signal<any[]>([]);
  readonly receipts = signal<any[]>([]);
  readonly payments = signal<any[]>([]);

  acctForm = { accountName: '', bankName: '', accountNumber: '', ifscCode: '', openingBalance: 0 };
  txType: 'RECEIPT' | 'PAYMENT' = 'RECEIPT';
  txForm: any = {
    bankAccountId: null,
    partyLedgerId: 0,
    date: new Date().toISOString().slice(0, 10),
    amount: 0,
    paymentMode: 'NEFT',
    referenceNo: '',
  };

  ngOnInit(): void {
    this.api.getLedgers().subscribe({
      next: (l) => {
        this.ledgers.set(l);
        if (l.length > 0) this.txForm.partyLedgerId = l[0].id;
      },
    });
    this.load();
  }

  load(): void {
    this.api.getBankAccounts().subscribe({ next: (d) => this.accounts.set(d) });
    this.api.getReceipts().subscribe({ next: (d) => this.receipts.set(d) });
    this.api.getPayments().subscribe({ next: (d) => this.payments.set(d) });
  }

  addAccount(): void {
    this.api.createBankAccount(this.acctForm).subscribe({
      next: () => {
        this.acctForm = { accountName: '', bankName: '', accountNumber: '', ifscCode: '', openingBalance: 0 };
        this.load();
      },
    });
  }

  postTx(): void {
    const req$ = this.txType === 'RECEIPT'
      ? this.api.recordReceipt(this.txForm)
      : this.api.recordPayment(this.txForm);
    req$.subscribe({ next: () => this.load() });
  }
}
