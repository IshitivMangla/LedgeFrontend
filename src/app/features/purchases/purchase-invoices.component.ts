import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-purchase-invoices',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Purchase Invoices &amp; Input Tax Credit</h1>
          <p class="text-xs text-slate-500">Duplicate supplier bill detection, RCM support, stock IN &amp; ITC posting.</p>
        </div>
        <button
          type="button"
          (click)="openNew()"
          class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          <app-icon name="plus" cls="w-3.5 h-3.5" />
          <span>Record Purchase</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-xs font-semibold text-slate-800">
              {{ editingId() ? 'Edit Purchase Invoice' : 'Record Purchase Invoice' }}
            </h2>
            <button type="button" (click)="closeForm()" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close">
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 text-xs">
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Supplier</label>
              <select [(ngModel)]="form.supplierId" class="w-full rounded border border-slate-300 px-2 py-1.5">
                @if (suppliers().length === 0) {
                  <option [ngValue]="0">-- Add a supplier first --</option>
                }
                @for (s of suppliers(); track s.id) {
                  <option [ngValue]="s.id">{{ s.name }} ({{ s.stateCode }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Supplier Bill #</label>
              <input [(ngModel)]="form.supplierInvoiceNo" placeholder="BILL-001" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Invoice Date</label>
              <input type="date" [(ngModel)]="form.invoiceDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Due Date</label>
              <input type="date" [(ngModel)]="form.dueDate" class="w-full rounded border border-slate-300 px-2 py-1.5" />
            </div>
            <div class="flex items-end gap-4 pb-1.5">
              <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" [(ngModel)]="form.itcEligible" /> ITC</label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" [(ngModel)]="form.reverseCharge" /> RCM</label>
            </div>
          </div>

          <div class="border border-slate-200 rounded overflow-x-auto">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Product</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Qty</th>
                  <th class="px-2.5 py-1.5 text-right w-28">Unit Cost (₹)</th>
                  <th class="px-2.5 py-1.5 text-left w-32">Batch</th>
                  <th class="px-2.5 py-1.5 w-12 text-center">Del</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (item of form.items; track $index) {
                  <tr>
                    <td class="px-2 py-1.5 min-w-[180px]">
                      <select [(ngModel)]="item.productId" class="w-full rounded border border-slate-300 px-2 py-1">
                        @if (products().length === 0) {
                          <option [ngValue]="0">-- Add a product first --</option>
                        }
                        @for (p of products(); track p.id) {
                          <option [ngValue]="p.id">{{ p.name }}</option>
                        }
                      </select>
                    </td>
                    <td class="px-2 py-1.5"><input type="number" min="0.01" step="0.01" [(ngModel)]="item.quantity" class="w-full text-right rounded border border-slate-300 px-2 py-1" /></td>
                    <td class="px-2 py-1.5"><input type="number" min="0" step="0.01" [(ngModel)]="item.unitPrice" class="w-full text-right rounded border border-slate-300 px-2 py-1" /></td>
                    <td class="px-2 py-1.5"><input [(ngModel)]="item.batchNumber" placeholder="BATCH-1" class="w-full rounded border border-slate-300 px-2 py-1" /></td>
                    <td class="px-2 py-1.5 text-center">
                      @if (form.items.length > 1) {
                        <button type="button" (click)="form.items.splice($index, 1)" class="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer" title="Remove row">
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
                <span>{{ editingId() ? 'Update Purchase' : 'Save Purchase' }}</span>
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
              <th class="px-3 py-2">Voucher #</th>
              <th class="px-3 py-2">Supplier</th>
              <th class="px-3 py-2">Supplier Bill #</th>
              <th class="px-3 py-2">Supply</th>
              <th class="px-3 py-2 text-right">Taxable</th>
              <th class="px-3 py-2 text-right">Input GST</th>
              <th class="px-3 py-2 text-right">Total</th>
              <th class="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (p of purchases(); track p.id) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2 whitespace-nowrap">{{ p.invoiceDate | companyDate }}</td>
                <td class="px-3 py-2 font-mono text-[11px]">{{ p.invoiceNumber }}</td>
                <td class="px-3 py-2 font-medium">{{ supplierName(p.supplierId) }}</td>
                <td class="px-3 py-2">{{ p.supplierInvoiceNo }}</td>
                <td class="px-3 py-2 text-slate-500">{{ p.supplyType }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ p.taxableAmount | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ (p.cgstAmount + p.sgstAmount + p.igstAmount) | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right tabular-nums font-medium">₹ {{ p.grandTotal | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-right">
                  @if (!p.paidAmount || p.paidAmount === 0) {
                    <button
                      type="button"
                      (click)="startEdit(p)"
                      class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Edit Purchase"
                    >
                      <app-icon name="edit" cls="w-3.5 h-3.5" />
                      <span>Edit</span>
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
export class PurchaseInvoicesComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly purchases = signal<any[]>([]);
  readonly suppliers = signal<any[]>([]);
  readonly products = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');

  form: any = this.blankForm();

  ngOnInit(): void {
    this.api.getSuppliers().subscribe({
      next: (s) => {
        this.suppliers.set(s);
        if (s.length > 0 && !this.form.supplierId) this.form.supplierId = s[0].id;
      },
    });
    this.api.getProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        if (p.length > 0 && !this.form.items[0].productId) {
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

  supplierName(supplierId: number): string {
    return this.suppliers().find((s) => s.id === supplierId)?.name || `#${supplierId}`;
  }

  openNew(): void {
    this.editingId.set(null);
    this.error.set('');
    this.form = this.blankForm();
    this.showForm.set(true);
  }

  startEdit(p: any): void {
    this.editingId.set(p.id);
    this.error.set('');
    this.form = {
      supplierId: p.supplierId,
      supplierInvoiceNo: p.supplierInvoiceNo || '',
      invoiceDate: p.invoiceDate || new Date().toISOString().slice(0, 10),
      dueDate: p.dueDate || p.invoiceDate || new Date().toISOString().slice(0, 10),
      itcEligible: Boolean(p.itcEligible),
      reverseCharge: Boolean(p.reverseCharge),
      items: (p.items || []).map((i: any) => ({
        productId: i.productId,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        batchNumber: '',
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

  addItem(): void {
    const p = this.products()[0];
    this.form.items.push({ productId: p?.id ?? 0, quantity: 1, unitPrice: p?.purchasePrice ?? 0, batchNumber: '' });
  }

  save(): void {
    this.error.set('');
    const id = this.editingId();
    const req$ = id ? this.api.updatePurchaseInvoice(id, this.form) : this.api.createPurchaseInvoice(this.form);
    req$.subscribe({
      next: () => {
        this.closeForm();
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to save purchase'),
    });
  }

  private blankForm() {
    const today = new Date().toISOString().slice(0, 10);
    const p = this.products()[0];
    return {
      supplierId: this.suppliers()[0]?.id ?? 0,
      supplierInvoiceNo: '',
      invoiceDate: today,
      dueDate: today,
      itcEligible: true,
      reverseCharge: false,
      items: [{ productId: p?.id ?? 0, quantity: 1, unitPrice: p?.purchasePrice ?? 0, batchNumber: '' }],
    };
  }
}
