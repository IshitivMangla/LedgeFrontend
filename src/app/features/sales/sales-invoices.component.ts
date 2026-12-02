import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-sales-invoices',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Sales &amp; Tax Invoicing</h1>
          <p class="text-xs text-slate-500">Editable item grid; posting automatically updates Accounting, Stock, GST &amp; Customer balance.</p>
        </div>
        <button
          type="button"
          (click)="openNew()"
          class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          <app-icon name="plus" cls="w-3.5 h-3.5" />
          <span>New Invoice</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-xs font-semibold text-slate-800">
              {{ editingId() ? 'Edit Sales Invoice' : 'Create Sales Invoice' }}
            </h2>
            <button type="button" (click)="closeForm()" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close">
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 text-xs">
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Customer</label>
              <select [(ngModel)]="form.customerId" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @if (customers().length === 0) {
                  <option [ngValue]="0">-- Add a customer first --</option>
                }
                @for (c of customers(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }} ({{ c.stateCode }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Document Type</label>
              <select [(ngModel)]="form.documentType" class="w-full rounded border border-slate-300 px-2 py-1.5">
                <option value="TAX_INVOICE">Tax Invoice</option>
                <option value="BILL_OF_SUPPLY">Bill of Supply</option>
                <option value="PROFORMA">Proforma</option>
                <option value="QUOTATION">Quotation</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Invoice Date</label>
              <input type="date" [(ngModel)]="form.invoiceDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Due Date</label>
              <input type="date" [(ngModel)]="form.dueDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Freight (₹)</label>
              <input type="number" min="0" [(ngModel)]="form.freightCharge" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div class="sm:col-span-2 md:col-span-6">
              <label class="block text-slate-600 mb-1">Notes</label>
              <input [(ngModel)]="form.notes" placeholder="Optional invoice remarks..." class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-x-auto">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Product</th>
                  <th class="px-2.5 py-1.5 text-right w-24">Qty</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Rate (₹)</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Discount</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Line Total</th>
                  <th class="px-2.5 py-1.5 w-12 text-center">Del</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (item of form.items; track $index) {
                  <tr>
                    <td class="px-2 py-1.5 min-w-[180px]">
                      <select [(ngModel)]="item.productId" (ngModelChange)="onProductPick($index, $event)" class="w-full rounded border border-slate-300 px-2 py-1">
                        @if (products().length === 0) {
                          <option [ngValue]="0">-- Add a product first --</option>
                        }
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
                        <button
                          type="button"
                          (click)="form.items.splice($index, 1)"
                          class="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Remove row"
                        >
                          <app-icon name="trash" cls="w-3.5 h-3.5" />
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-2 text-xs">
            <button type="button" (click)="addItem()" class="inline-flex items-center gap-1 text-blue-600 hover:underline cursor-pointer">
              <app-icon name="plus" cls="w-3.5 h-3.5" />
              <span>Add Row</span>
            </button>
            <div class="flex gap-2">
              <button type="button" (click)="closeForm()" class="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="button" (click)="save()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-700 cursor-pointer">
                <app-icon name="check" cls="w-3.5 h-3.5" />
                <span>{{ editingId() ? 'Update & Re-Post Invoice' : 'Save & Post Invoice' }}</span>
              </button>
            </div>
          </div>
          @if (error()) {
            <div class="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{{ error() }}</div>
          }
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Date</th>
              <th class="px-3 py-2">Invoice #</th>
              <th class="px-3 py-2">Customer</th>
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
                <td class="px-3 py-2 whitespace-nowrap">{{ inv.invoiceDate | companyDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px] font-medium">{{ inv.invoiceNumber }}</td>
                <td class="px-3 py-2 font-medium">{{ customerName(inv.customerId) }}</td>
                <td class="px-3 py-2">{{ inv.documentType }}</td>
                <td class="px-3 py-2 text-slate-500">{{ inv.supplyType }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ inv.taxableAmount | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ (inv.cgstAmount + inv.sgstAmount + inv.igstAmount) | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums font-medium">₹ {{ inv.grandTotal | number:'1.2-2' }}</td>
                <td class="px-3 py-2">
                  <span
                    class="rounded px-1.5 py-0.5 text-[11px]"
                    [class]="inv.status === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'"
                  >
                    {{ inv.status }}
                  </span>
                </td>
                <td class="px-3 py-2 text-right whitespace-nowrap">
                  <div class="inline-flex items-center gap-1.5">
                    @if (inv.status !== 'CANCELLED' && (!inv.paidAmount || inv.paidAmount === 0)) {
                      <button
                        type="button"
                        (click)="startEdit(inv)"
                        class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                        title="Edit Invoice"
                      >
                        <app-icon name="edit" cls="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    }
                    <button
                      type="button"
                      (click)="downloadPdf(inv.id)"
                      class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
                      title="Download PDF"
                    >
                      <app-icon name="pdf" cls="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      (click)="triggerEInvoice(inv.id)"
                      class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="E-Invoice"
                    >
                      <app-icon name="bolt" cls="w-3.5 h-3.5" />
                      <span>E-Inv</span>
                    </button>
                    @if (inv.status !== 'CANCELLED' && (!inv.paidAmount || inv.paidAmount === 0)) {
                      <button
                        type="button"
                        (click)="cancelInv(inv.id)"
                        class="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Cancel Invoice"
                      >
                        <app-icon name="ban" cls="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    }
                  </div>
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
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');
  readonly einvNotice = signal('');

  form: any = this.blankForm();

  ngOnInit(): void {
    this.api.getCustomers().subscribe({
      next: (c) => {
        this.customers.set(c);
        if (c.length > 0 && !this.form.customerId) this.form.customerId = c[0].id;
      },
    });
    this.api.getProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        if (p.length > 0 && !this.form.items[0].productId) {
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

  customerName(customerId: number): string {
    return this.customers().find((c) => c.id === customerId)?.name || `#${customerId}`;
  }

  openNew(): void {
    this.editingId.set(null);
    this.error.set('');
    this.form = this.blankForm();
    this.showForm.set(true);
  }

  startEdit(inv: any): void {
    this.editingId.set(inv.id);
    this.error.set('');
    this.form = {
      customerId: inv.customerId,
      documentType: inv.documentType || 'TAX_INVOICE',
      invoiceDate: inv.invoiceDate || new Date().toISOString().slice(0, 10),
      dueDate: inv.dueDate || inv.invoiceDate || new Date().toISOString().slice(0, 10),
      freightCharge: Number(inv.freightCharge || 0),
      notes: inv.notes || '',
      items: (inv.items || []).map((i: any) => ({
        productId: i.productId,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        discountAmount: Number(i.discountAmount || 0),
        description: i.description || '',
      })),
    };
    if (this.form.items.length === 0) {
      this.addItem();
    }
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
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
    const id = this.editingId();
    const req$ = id ? this.api.updateSalesInvoice(id, this.form) : this.api.createSalesInvoice(this.form);
    req$.subscribe({
      next: () => {
        this.closeForm();
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to post invoice'),
    });
  }

  cancelInv(id: number): void {
    this.error.set('');
    this.api.cancelSalesInvoice(id).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(err?.error?.message || 'Failed to cancel invoice'),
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
      next: (res) => this.einvNotice.set(`E-Invoice status for #${id}: ${res.status} (${res.errorMessage || res.irn || 'OK'})`),
    });
  }

  private blankForm() {
    const today = new Date().toISOString().slice(0, 10);
    const p = this.products()[0];
    return {
      customerId: this.customers()[0]?.id ?? 0,
      documentType: 'TAX_INVOICE',
      invoiceDate: today,
      dueDate: today,
      freightCharge: 0,
      notes: '',
      items: [{ productId: p?.id ?? 0, quantity: 1, unitPrice: p?.sellingPrice ?? 0, discountAmount: 0 }],
    };
  }
}
