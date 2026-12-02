import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Inventory, Products &amp; Warehouses</h1>
          <p class="text-xs text-slate-500">FIFO &amp; Weighted Average stock valuation with negative-stock guards.</p>
        </div>
        <button
          type="button"
          (click)="openNew()"
          class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          <app-icon name="plus" cls="w-3.5 h-3.5" />
          <span>New Product</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-xs font-semibold text-slate-800">
              {{ editingId() ? 'Edit Product' : 'Add Product' }}
            </h2>
            <button type="button" (click)="closeForm()" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close">
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div>
              <label class="block text-slate-600 mb-1">SKU</label>
              <input [(ngModel)]="form.sku" [disabled]="editingId() !== null" placeholder="PROD-01" class="w-full rounded border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-100" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-slate-600 mb-1">Product Name</label>
              <input [(ngModel)]="form.name" placeholder="Product Name" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">HSN / SAC</label>
              <input [(ngModel)]="form.hsnSac" placeholder="8471" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Unit</label>
              <select [(ngModel)]="form.unitId" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                @if (units().length === 0) {
                  <option [ngValue]="0">-- Loading units --</option>
                }
                @for (u of units(); track u.id) {
                  <option [ngValue]="u.id">{{ u.name }} ({{ u.code }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">GST %</label>
              <input type="number" min="0" step="0.01" [(ngModel)]="form.gstRate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Purchase Price (₹)</label>
              <input type="number" min="0" step="0.01" [(ngModel)]="form.purchasePrice" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Selling Price (₹)</label>
              <input type="number" min="0" step="0.01" [(ngModel)]="form.sellingPrice" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Valuation Method</label>
              <select [(ngModel)]="form.valuationMethod" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                <option value="FIFO">FIFO</option>
                <option value="WEIGHTED_AVERAGE">Weighted Average</option>
                <option value="STANDARD_COST">Standard Cost</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Reorder Level</label>
              <input type="number" min="0" [(ngModel)]="form.reorderLevel" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            @if (!editingId()) {
              <div>
                <label class="block text-slate-600 mb-1">Opening Qty</label>
                <input type="number" min="0" [(ngModel)]="form.openingQty" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
              </div>
            }
          </div>

          <div class="flex justify-end gap-2 pt-1">
            <button type="button" (click)="closeForm()" class="rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="button" (click)="save()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">
              <app-icon name="check" cls="w-3.5 h-3.5" />
              <span>{{ editingId() ? 'Update Product' : 'Save Product' }}</span>
            </button>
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
              <th class="px-3 py-2">SKU</th>
              <th class="px-3 py-2">Product</th>
              <th class="px-3 py-2">HSN</th>
              <th class="px-3 py-2 text-right">GST %</th>
              <th class="px-3 py-2 text-right">Sell Rate</th>
              <th class="px-3 py-2">Valuation</th>
              <th class="px-3 py-2 text-right">Available</th>
              <th class="px-3 py-2 text-right">Stock Value</th>
              <th class="px-3 py-2">Alert</th>
              <th class="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (s of summary(); track s.productId) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2 font-mono text-[11px]">{{ s.sku }}</td>
                <td class="px-3 py-2 font-medium">{{ s.name }}</td>
                <td class="px-3 py-2">{{ s.hsnSac || '-' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">{{ s.gstRate | number:'1.0-2' }}%</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ s.sellingPrice | number:'1.2-2' }}</td>
                <td class="px-3 py-2 text-slate-500">{{ s.valuationMethod }}</td>
                <td class="px-3 py-2 text-right tabular-nums">{{ s.availableQty }} {{ s.unitCode }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ s.totalValue | number:'1.2-2' }}</td>
                <td class="px-3 py-2">
                  @if (s.lowStock) {
                    <span class="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700">Low Stock</span>
                  } @else {
                    <span class="text-slate-400">OK</span>
                  }
                </td>
                <td class="px-3 py-2 text-right">
                  <button
                    type="button"
                    (click)="startEdit(s)"
                    class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title="Edit Product"
                  >
                    <app-icon name="edit" cls="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class InventoryComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly units = signal<any[]>([]);
  readonly summary = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');

  form: any = this.blankForm();

  ngOnInit(): void {
    this.api.getUnits().subscribe({
      next: (u) => {
        this.units.set(u);
        if (u.length > 0 && !this.form.unitId) this.form.unitId = u[0].id;
      },
    });
    this.load();
  }

  load(): void {
    this.api.getStockSummary().subscribe({ next: (s) => this.summary.set(s) });
  }

  openNew(): void {
    this.editingId.set(null);
    this.error.set('');
    this.form = this.blankForm();
    this.showForm.set(true);
  }

  startEdit(s: any): void {
    this.editingId.set(s.productId);
    this.error.set('');
    this.form = {
      unitId: s.unitId || this.units()[0]?.id || 0,
      sku: s.sku || '',
      name: s.name || '',
      hsnSac: s.hsnSac || '',
      gstRate: Number(s.gstRate ?? 18),
      purchasePrice: Number(s.purchasePrice ?? 0),
      sellingPrice: Number(s.sellingPrice ?? 0),
      reorderLevel: Number(s.reorderLevel ?? 5),
      valuationMethod: s.valuationMethod || 'FIFO',
      openingQty: 0,
    };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save(): void {
    this.error.set('');
    const id = this.editingId();
    const req$ = id ? this.api.updateProduct(id, this.form) : this.api.createProduct(this.form);
    req$.subscribe({
      next: () => {
        this.closeForm();
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to save product'),
    });
  }

  private blankForm() {
    return {
      unitId: this.units()[0]?.id ?? 0,
      sku: '',
      name: '',
      hsnSac: '',
      gstRate: 18,
      purchasePrice: 0,
      sellingPrice: 0,
      reorderLevel: 5,
      valuationMethod: 'FIFO',
      openingQty: 0,
    };
  }
}
