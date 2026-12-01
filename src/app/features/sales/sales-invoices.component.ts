import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-sales-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Sales &amp; Tax Invoicing</h1>
          <p class="text-xs text-slate-500">Editable item grid; posting automatically updates Accounting, Stock, GST &amp; Customer balance.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          + New Invoice
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div class="col-span-2">
              <label class="block text-xs text-slate-600 mb-1">Customer</label>
              <select [(ngModel)]="form.customerId" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @for (c of customers(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }} ({{ c.stateCode }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">Document Type</label>
              <select [(ngModel)]="form.documentType" class="w-full rounded border border-slate-300 px-2 py-1.5">
                <option value="TAX_INVOICE">Tax Invoice</option>
                <option value="BILL_OF_SUPPLY">Bill of Supply</option>
                <option value="PROFORMA">Proforma</option>
                <option value="QUOTATION">Quotation</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">Date</label>
              <input type="date" [(ngModel)]="form.invoiceDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div>
              <label class="block text-xs text-slate-600 mb-1">Freight (₹)</label>
              <input type="number" min="0" [(ngModel)]="form.freightCharge" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-hidden">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Product</th>
                  <th class="px-2.5 py-1.5 text-right w-24">Qty</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Rate (₹)</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Discount</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Line Total</th>
                  <th class="px-2.5 py-1.5 w-12"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (item of form.items; track $index) {
                  <tr>
                    <td class="px-2 py-1.5">
                      <select [(ngModel)]="item.productId" (ngModelChange)="onProductPick($index, $event)" class="w-full rounded border border-slate-300 px-2 py-1">
                        @for (p of products(); track p.id) {
                          <option [ngValue]="p.id">{{ p.name }} (GST {{ p.gstRate }}%)</option>
                        }
                      </select>
                    </td>
                    <td class="px-2 py-1.5">
                      <input type="number" min="0.01" step="0.01" [(ngModel)]="item.quantity" class="w-full text-right rounded border border-slate-300 px-2 py-1" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input type="number" min="0" step="0.01" [(ngModel)]="item.unitPrice" class="w-full text-right rounded border border-slate-300 px-2 py-1" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input type="number" min="0" step="0.01" [(ngModel)]="item.discountAmount" class="w-full text-right rounded border border-slate-300 px-2 py-1" />
                    </td>
                    <td class="px-2 py-1.5 text-right tabular-nums">
                      ₹ {{ (item.quantity * item.unitPrice - item.discountAmount) | number:'1.2-2' }}
                    </td>
                    <td class="px-2 py-1.5 text-center">
                      @if (form.items.length > 1) {
                        <button type="button" (click)="form.items.splice($index, 1)" class="text-red-600">x</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex justify-between items-center text-xs">
            <button type="button" (click)="addItem()" class="text-blue-600 hover:underline cursor-pointer">+ Add Row</button>
            <button type="button" (click)="save()" class="rounded bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-700 cursor-pointer">
              Save &amp; Post Invoice
            </button>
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
              <th class="px-3 py-2">Invoice #</th>
              <th class="px-3 py-2">Type</th>
              <th class="px-3 py-2">Supply</th>
              <th class="px-3 py-2 text-right">Taxable</th>
              <th class="px-3 py-2 text-right">GST</th>
              <th class="px-3 py-2 text-right">Grand Total</th>
              <th class="px-3 py-2">Status</th>
              <th class="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (inv of invoices(); track inv.id) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2">{{ inv.invoiceDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px] font-medium">{{ inv.invoiceNumber }}</td>
                <td class="px-3 py-2">{{ inv.documentType }}</td>
                <td class="px-3 py-2 text-slate-500">{{ inv.supplyType }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ inv.taxableAmount | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ (inv.cgstAmount + inv.sgstAmount + inv.igstAmount) | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums font-medium">₹ {{ inv.grandTotal | number:'1.2-2' }}</td>
                <td class="px-3 py-2">{{ inv.status }}</td>
                <td class="px-3 py-2 text-right space-x-2">
                  <button type="button" (click)="downloadPdf(inv.id)" class="text-blue-600 hover:underline cursor-pointer">PDF</button>
                  <button type="button" (click)="triggerEInvoice(inv.id)" class="text-slate-600 hover:underline cursor-pointer">E-Inv</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (einvNotice()) {
        <div class="rounded border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">{{ einvNotice() }}</div>
      }
    </div>
  `,
})
export class SalesInvoicesComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly invoices = signal<any[]>([]);
  readonly customers = signal<any[]>([]);
  readonly products = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly error = signal('');
  readonly einvNotice = signal('');

  form = {
    customerId: 0,
    documentType: 'TAX_INVOICE',
    invoiceDate: new Date().toISOString().slice(0, 10),
    freightCharge: 0,
    items: [{ productId: 0, quantity: 1, unitPrice: 0, discountAmount: 0 }],
  };

  ngOnInit(): void {
    this.api.getCustomers().subscribe({
      next: (c) => {
        this.customers.set(c);
        if (c.length > 0) this.form.customerId = c[0].id;
      },
    });
    this.api.getProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        if (p.length > 0) {
          this.form.items[0].productId = p[0].id;
          this.form.items[0].unitPrice = p[0].sellingPrice;
        }
      },
    });
    this.load();
  }

  load(): void {
    this.api.getSalesInvoices().subscribe({ next: (d) => this.invoices.set(d) });
  }

  onProductPick(idx: number, productId: number): void {
    const prod = this.products().find((p) => p.id === productId);
    if (prod) this.form.items[idx].unitPrice = prod.sellingPrice;
  }

  addItem(): void {
    const p = this.products()[0];
    this.form.items.push({ productId: p?.id ?? 0, quantity: 1, unitPrice: p?.sellingPrice ?? 0, discountAmount: 0 });
  }

  save(): void {
    this.error.set('');
    this.api.createSalesInvoice(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to create invoice'),
    });
  }

  downloadPdf(id: number): void {
    this.api.downloadInvoicePdf(id).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  triggerEInvoice(id: number): void {
    this.api.submitEInvoice(id).subscribe({
      next: (res) => this.einvNotice.set(`E-Invoice status: ${res.status} — ${res.errorMessage || res.irn || ''}`),
      error: (err) => this.einvNotice.set(err?.error?.message || 'E-Invoice check failed'),
    });
  }
}
