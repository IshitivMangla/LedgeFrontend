import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Inventory, Products &amp; Warehouses</h1>
          <p class="text-xs text-slate-500">FIFO &amp; Weighted Average stock valuation with negative-stock guards.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          + New Product
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <input [(ngModel)]="form.sku" placeholder="SKU (PROD-01)" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.name" placeholder="Product Name" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.hsnSac" placeholder="HSN/SAC" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <select [(ngModel)]="form.unitId" class="rounded border border-slate-300 px-2.5 py-1.5">
            @for (u of units(); track u.id) {
              <option [ngValue]="u.id">{{ u.name }} ({{ u.code }})</option>
            }
          </select>
          <input type="number" [(ngModel)]="form.gstRate" placeholder="GST %" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input type="number" [(ngModel)]="form.purchasePrice" placeholder="Purchase Price" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input type="number" [(ngModel)]="form.sellingPrice" placeholder="Selling Price" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <select [(ngModel)]="form.valuationMethod" class="rounded border border-slate-300 px-2.5 py-1.5">
            <option value="FIFO">FIFO</option>
            <option value="WEIGHTED_AVERAGE">Weighted Average</option>
            <option value="STANDARD_COST">Standard Cost</option>
          </select>
          <input type="number" [(ngModel)]="form.openingQty" placeholder="Opening Qty" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input type="number" [(ngModel)]="form.reorderLevel" placeholder="Reorder Level" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <button type="button" (click)="save()" class="col-span-2 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white cursor-pointer">Save Product</button>
        </div>
      }

      @if (error()) {
        <div class="text-xs text-red-600">{{ error() }}</div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">SKU</th>
              <th class="px-3 py-2">Product</th>
              <th class="px-3 py-2">HSN</th>
              <th class="px-3 py-2">Valuation</th>
              <th class="px-3 py-2 text-right">Available</th>
              <th class="px-3 py-2 text-right">Stock Value</th>
              <th class="px-3 py-2">Alert</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (s of summary(); track s.productId) {
              <tr>
                <td class="px-3 py-2 font-mono text-[11px]">{{ s.sku }}</td>
                <td class="px-3 py-2 font-medium">{{ s.name }}</td>
                <td class="px-3 py-2">{{ s.hsnSac || '-' }}</td>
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
  readonly error = signal('');

  form = {
    unitId: 0,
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

  ngOnInit(): void {
    this.api.getUnits().subscribe({
      next: (u) => {
        this.units.set(u);
        if (u.length > 0) this.form.unitId = u[0].id;
      },
    });
    this.load();
  }

  load(): void {
    this.api.getStockSummary().subscribe({ next: (s) => this.summary.set(s) });
  }

  save(): void {
    this.error.set('');
    this.api.createProduct(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to save product'),
    });
  }
}
