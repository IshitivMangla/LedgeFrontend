import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-purchase-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Purchase Invoices &amp; Input Tax Credit</h1>
          <p class="text-xs text-slate-500">Duplicate supplier bill detection, RCM support, stock IN &amp; ITC posting.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          + Record Purchase
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
            <select [(ngModel)]="form.supplierId" class="col-span-2 rounded border border-slate-300 px-2 py-1.5">
              @for (s of suppliers(); track s.id) {
                <option [ngValue]="s.id">{{ s.name }} ({{ s.stateCode }})</option>
              }
            </select>
            <input [(ngModel)]="form.supplierInvoiceNo" placeholder="Supplier Bill #" class="rounded border border-slate-300 px-2 py-1.5" />
            <input type="date" [(ngModel)]="form.invoiceDate" class="rounded border border-slate-300 px-2 py-1.5" />
            <div class="flex items-center gap-3 text-xs">
              <label class="flex items-center gap-1"><input type="checkbox" [(ngModel)]="form.itcEligible" /> ITC</label>
              <label class="flex items-center gap-1"><input type="checkbox" [(ngModel)]="form.reverseCharge" /> RCM</label>
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-hidden">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Product</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Qty</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Unit Cost (₹)</th>
                  <th class="px-2.5 py-1.5 text-left w-32">Batch</th>
                </tr>
              </thead>
              <tbody>
                @for (item of form.items; track $index) {
                  <tr>
                    <td class="px-2 py-1.5">
                      <select [(ngModel)]="item.productId" class="w-full rounded border border-slate-300 px-2 py-1">
                        @for (p of products(); track p.id) {
                          <option [ngValue]="p.id">{{ p.name }}</option>
                        }
                      </select>
                    </td>
                    <td class="px-2 py-1.5"><input type="number" [(ngModel)]="item.quantity" class="w-full text-right rounded border border-slate-300 px-2 py-1" /></td>
                    <td class="px-2 py-1.5"><input type="number" [(ngModel)]="item.unitPrice" class="w-full text-right rounded border border-slate-300 px-2 py-1" /></td>
                    <td class="px-2 py-1.5"><input [(ngModel)]="item.batchNumber" placeholder="BATCH-1" class="w-full rounded border border-slate-300 px-2 py-1" /></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex justify-between text-xs">
            <button type="button" (click)="addItem()" class="text-blue-600 hover:underline">+ Add Row</button>
            <button type="button" (click)="save()" class="rounded bg-blue-600 px-4 py-1.5 font-medium text-white cursor-pointer">Save Purchase</button>
          </div>
          @if (error()) {
            <div class="text-xs text-red-600">{{ error() }}</div>
          }
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Date</th>
              <th class="px-3 py-2">Voucher #</th>
              <th class="px-3 py-2">Supplier Bill #</th>
              <th class="px-3 py-2">Supply</th>
              <th class="px-3 py-2 text-right">Taxable</th>
              <th class="px-3 py-2 text-right">Input GST</th>
              <th class="px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (p of purchases(); track p.id) {
              <tr>
                <td class="px-3 py-2">{{ p.invoiceDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px]">{{ p.invoiceNumber }}</td>
                <td class="px-3 py-2">{{ p.supplierInvoiceNo }}</td>
                <td class="px-3 py-2 text-slate-500">{{ p.supplyType }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ p.taxableAmount | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ (p.cgstAmount + p.sgstAmount + p.igstAmount) | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums font-medium">₹ {{ p.grandTotal | number:'1.2-2' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PurchaseInvoicesComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly purchases = signal<any[]>([]);
  readonly suppliers = signal<any[]>([]);
  readonly products = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly error = signal('');

  form = {
    supplierId: 0,
    supplierInvoiceNo: '',
    invoiceDate: new Date().toISOString().slice(0, 10),
    itcEligible: true,
    reverseCharge: false,
    items: [{ productId: 0, quantity: 1, unitPrice: 0, batchNumber: '' }],
  };

  ngOnInit(): void {
    this.api.getSuppliers().subscribe({
      next: (s) => {
        this.suppliers.set(s);
        if (s.length > 0) this.form.supplierId = s[0].id;
      },
    });
    this.api.getProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        if (p.length > 0) {
          this.form.items[0].productId = p[0].id;
          this.form.items[0].unitPrice = p[0].purchasePrice;
        }
      },
    });
    this.load();
  }

  load(): void {
    this.api.getPurchaseInvoices().subscribe({ next: (d) => this.purchases.set(d) });
  }

  addItem(): void {
    const p = this.products()[0];
    this.form.items.push({ productId: p?.id ?? 0, quantity: 1, unitPrice: p?.purchasePrice ?? 0, batchNumber: '' });
  }

  save(): void {
    this.error.set('');
    this.api.createPurchaseInvoice(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to record purchase'),
    });
  }
}
