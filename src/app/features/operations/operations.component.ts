import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../../core/api/erp-api.service';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div>
        <h1 class="text-base font-semibold text-slate-900">{{ section }}</h1>
      </div>

      <div class="max-w-3xl text-sm">
        @if (section === 'Payroll') {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="font-semibold text-slate-800">Employees ({{ employees().length }})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-slate-600 mb-1">Employee Code</label>
              <input [(ngModel)]="empForm.employeeCode" placeholder="EMP01" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Full Name</label>
              <input [(ngModel)]="empForm.fullName" placeholder="Full Name" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Joining Date</label>
              <input type="date" [(ngModel)]="empForm.joiningDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-slate-600 mb-1">Basic (₹)</label>
                <input type="number" min="0" [(ngModel)]="empForm.basicSalary" class="w-full rounded border border-slate-300 px-2 py-1.5" />
              </div>
              <div>
                <label class="block text-slate-600 mb-1">HRA (₹)</label>
                <input type="number" min="0" [(ngModel)]="empForm.hra" class="w-full rounded border border-slate-300 px-2 py-1.5" />
              </div>
            </div>
          </div>
          <button type="button" (click)="addEmployee()" class="rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">Add Employee</button>
          <div class="pt-2 border-t border-slate-100 space-y-1">
            @for (e of employees(); track e.id) {
              <div class="flex justify-between py-0.5"><span>{{ e.employeeCode }} - {{ e.fullName }}</span><span class="tabular-nums">Basic ₹ {{ e.basicSalary | number:'1.0-0' }}</span></div>
            }
          </div>
        </div>

        } @else if (section === 'Fixed Assets') {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3">
          <div class="font-semibold text-slate-800">Asset register ({{ assets().length }})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-slate-600 mb-1">Asset Code</label>
              <input [(ngModel)]="assetForm.assetCode" placeholder="CNC-01" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Asset Name</label>
              <input [(ngModel)]="assetForm.name" placeholder="Asset Name" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Acquisition Date</label>
              <input type="date" [(ngModel)]="assetForm.acquisitionDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Category</label>
              <input [(ngModel)]="assetForm.category" placeholder="Plant & Machinery" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Cost (₹)</label>
              <input type="number" min="0" [(ngModel)]="assetForm.cost" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Depreciation</label>
              <select [(ngModel)]="assetForm.method" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                <option value="SLM">SLM</option>
                <option value="WDV">WDV</option>
              </select>
            </div>
          </div>
          <button type="button" (click)="addAsset()" class="rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">Register Asset</button>
          <div class="pt-2 border-t border-slate-100 space-y-1">
            @for (a of assets(); track a.id) {
              <div class="flex justify-between py-0.5"><span>{{ a.assetCode }} - {{ a.name }} ({{ a.depreciationMethod }})</span><span class="tabular-nums">₹ {{ a.cost | number:'1.0-0' }}</span></div>
            }
          </div>
        </div>
        } @else {
      <div class="bg-white border border-slate-200 rounded-md p-4 text-xs">
        <div class="font-semibold text-slate-800 mb-2">Production orders ({{ orders().length }})</div>
        @for (o of orders(); track o.id) {
          <div class="flex justify-between py-1 border-b border-slate-100">
            <span class="font-mono">{{ o.orderNumber }}</span>
            <span>{{ o.orderDate | companyDate }}</span>
            <span>Qty: {{ o.producedQty }}</span>
            <span class="tabular-nums">Cost: ₹ {{ o.totalProductionCost | number:'1.2-2' }}</span>
          </div>
        } @empty { <p class="text-slate-500">No production orders recorded.</p> }
      </div>
      }
      </div>
    </div>
  `,
})
export class OperationsComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly section = inject(ActivatedRoute).snapshot.data['section'] as string;

  readonly employees = signal<any[]>([]);
  readonly assets = signal<any[]>([]);
  readonly orders = signal<any[]>([]);

  empForm = {
    employeeCode: '',
    fullName: '',
    department: 'General',
    designation: 'Staff',
    joiningDate: new Date().toISOString().slice(0, 10),
    basicSalary: 20000,
    hra: 8000,
    allowances: 2000,
  };

  assetForm = {
    assetCode: '',
    name: '',
    category: 'Plant & Machinery',
    acquisitionDate: new Date().toISOString().slice(0, 10),
    cost: 100000,
    salvageValue: 5000,
    usefulLifeYears: 5,
    method: 'SLM',
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.section === 'Payroll') this.api.getEmployees().subscribe({ next: (d) => this.employees.set(d) });
    if (this.section === 'Fixed Assets') this.api.getAssets().subscribe({ next: (d) => this.assets.set(d) });
    if (this.section === 'Manufacturing') this.api.getProductionOrders().subscribe({ next: (d) => this.orders.set(d) });
  }

  addEmployee(): void {
    this.api.createEmployee(this.empForm).subscribe({
      next: () => {
        this.empForm.employeeCode = '';
        this.empForm.fullName = '';
        this.load();
      },
    });
  }

  addAsset(): void {
    this.api.createAsset(this.assetForm).subscribe({
      next: () => {
        this.assetForm.assetCode = '';
        this.assetForm.name = '';
        this.load();
      },
    });
  }
}
