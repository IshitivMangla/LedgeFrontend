import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Customers &amp; Receivables</h1>
          <p class="text-xs text-slate-500">Each customer automatically creates a Sundry Debtor ledger.</p>
        </div>
        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
        >
          + New Customer
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <input [(ngModel)]="form.code" placeholder="Code (CUST01)" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.name" placeholder="Customer Name" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.stateName" placeholder="State (Maharashtra)" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.stateCode" placeholder="State Code (27)" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.gstin" placeholder="GSTIN (optional)" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.mobile" placeholder="Mobile" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <input [(ngModel)]="form.billingAddress" placeholder="Billing Address" class="rounded border border-slate-300 px-2.5 py-1.5" />
          <button type="button" (click)="save()" class="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white cursor-pointer">Save Customer</button>
        </div>
      }

      @if (error()) {
        <div class="text-xs text-red-600">{{ error() }}</div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Code</th>
              <th class="px-3 py-2">Name</th>
              <th class="px-3 py-2">State</th>
              <th class="px-3 py-2">GSTIN</th>
              <th class="px-3 py-2 text-right">Outstanding</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (c of outstanding(); track c.partyId) {
              <tr>
                <td class="px-3 py-2 font-mono text-[11px]">{{ c.code }}</td>
                <td class="px-3 py-2 font-medium">{{ c.name }}</td>
                <td class="px-3 py-2 text-slate-500">-</td>
                <td class="px-3 py-2 font-mono text-[11px]">{{ c.gstin || 'Unregistered' }}</td>
                <td class="px-3 py-2 text-right tabular-nums">₹ {{ c.balance | number:'1.2-2' }} {{ c.drCr }}</td>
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
  readonly error = signal('');
  form = { code: '', name: '', stateName: 'Maharashtra', stateCode: '27', gstin: '', mobile: '', billingAddress: '' };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getCustomerOutstanding().subscribe({ next: (d) => this.outstanding.set(d) });
  }

  save(): void {
    this.error.set('');
    this.api.createCustomer(this.form).subscribe({
      next: () => {
        this.showForm.set(false);
        this.form = { code: '', name: '', stateName: 'Maharashtra', stateCode: '27', gstin: '', mobile: '', billingAddress: '' };
        this.load();
      },
      error: (err) => this.error.set(err?.error?.message || 'Failed to save customer'),
    });
  }
}
