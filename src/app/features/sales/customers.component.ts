import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Customers &amp; Receivables</h1>
          <p class="text-xs text-slate-500">Each customer automatically syncs a Sundry Debtor ledger.</p>
        </div>
        <button
          type="button"
          (click)="openNew()"
          class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          <app-icon name="plus" cls="w-3.5 h-3.5" />
          <span>New Customer</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-xs font-semibold text-slate-800">
              {{ editingId() ? 'Edit Customer' : 'Add Customer' }}
            </h2>
            <button type="button" (click)="closeForm()" class="p-1 text-slate-400 hover:text-slate-700 cursor-pointer" title="Close">
              <app-icon name="x" cls="w-4 h-4" />
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div>
              <label class="block text-slate-600 mb-1">Code</label>
              <input [(ngModel)]="form.code" [disabled]="editingId() !== null" placeholder="CUST01" class="w-full rounded border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-100" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Customer Name</label>
              <input [(ngModel)]="form.name" placeholder="Customer Name" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">State Name</label>
              <input [(ngModel)]="form.stateName" placeholder="Maharashtra" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">State Code</label>
              <input [(ngModel)]="form.stateCode" placeholder="27" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">GSTIN (optional)</label>
              <input [(ngModel)]="form.gstin" placeholder="27AABCU9603R1ZM" class="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Mobile</label>
              <input [(ngModel)]="form.mobile" placeholder="9876543210" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Email</label>
              <input [(ngModel)]="form.email" type="email" placeholder="accounts@customer.in" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Credit Days</label>
              <input [(ngModel)]="form.creditDays" type="number" min="0" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div class="sm:col-span-2 md:col-span-4">
              <label class="block text-slate-600 mb-1">Billing Address</label>
              <input [(ngModel)]="form.billingAddress" placeholder="Street, City, PIN" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-1">
            <button type="button" (click)="closeForm()" class="rounded border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="button" (click)="save()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">
              <app-icon name="check" cls="w-3.5 h-3.5" />
              <span>{{ editingId() ? 'Update Customer' : 'Save Customer' }}</span>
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
              <th class="px-3 py-2">Code</th>
              <th class="px-3 py-2">Name</th>
              <th class="px-3 py-2">State</th>
              <th class="px-3 py-2">Mobile</th>
              <th class="px-3 py-2">GSTIN</th>
              <th class="px-3 py-2 text-right">Outstanding</th>
              <th class="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (c of outstanding(); track c.partyId) {
              <tr class="hover:bg-slate-50">
                <td class="px-3 py-2 font-mono text-[11px]">{{ c.code }}</td>
                <td class="px-3 py-2 font-medium">{{ c.name }}</td>
                <td class="px-3 py-2 text-slate-600">{{ c.stateName ? (c.stateName + ' (' + c.stateCode + ')') : '-' }}</td>
                <td class="px-3 py-2 text-slate-600">{{ c.mobile || '-' }}</td>
                <td class="px-3 py-2 font-mono text-[11px]">{{ c.gstin || 'Unregistered' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ c.balance | number:'1.2-2' }} {{ c.drCr }}</td>
                <td class="px-3 py-2 text-right">
                  <button
                    type="button"
                    (click)="startEdit(c)"
                    class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title="Edit Customer"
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
export class CustomersComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly outstanding = signal<any[]>([]);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');
  form = this.blankForm();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getCustomerOutstanding().subscribe({ next: (d) => this.outstanding.set(d) });
  }

  openNew(): void {
    this.editingId.set(null);
    this.form = this.blankForm();
    this.error.set('');
    this.showForm.set(true);
  }

  startEdit(c: any): void {
    this.editingId.set(c.partyId);
    this.error.set('');
    this.form = {
      code: c.code || '',
      name: c.name || '',
      stateName: c.stateName || 'Maharashtra',
      stateCode: c.stateCode || '27',
      gstin: c.gstin || '',
      mobile: c.mobile || '',
      email: c.email || '',
      creditDays: c.creditDays ?? 30,
      billingAddress: c.billingAddress || '',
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
    const req$ = id ? this.api.updateCustomer(id, this.form) : this.api.createCustomer(this.form);
    req$.subscribe({
      next: () => {
        this.closeForm();
        this.form = this.blankForm();
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to save customer'),
    });
  }

  private blankForm() {
    return {
      code: '', name: '', stateName: 'Maharashtra', stateCode: '27',
      gstin: '', mobile: '', email: '', creditDays: 30, billingAddress: '',
    };
  }
}
