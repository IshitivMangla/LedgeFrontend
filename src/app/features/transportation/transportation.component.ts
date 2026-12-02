import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { TenantStore } from '../../core/tenant/tenant.store';
import { ErpApiService } from '../../core/api/erp-api.service';
import { UiIconComponent } from '../../shared/ui/ui-icon.component';

import { CompanyDatePipe } from '../../shared/ui/company-date.pipe';

@Component({
  selector: 'app-transportation',
  standalone: true,
  imports: [CompanyDatePipe, CommonModule, FormsModule, UiIconComponent],
  template: `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base font-semibold text-slate-900">Transport</h1>
        </div>
        <div class="flex gap-2">
          <button type="button" (click)="openShipment(shipmentForm)" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">
            <app-icon name="plus" cls="w-3.5 h-3.5" />
            <span>New Shipment</span>
          </button>
        </div>
      </div>

      <section aria-label="Transport directory" class="directory-strip bg-white border border-slate-200">
        @for (directory of directories; track directory.key) {
          <div class="directory-item">
            <div>
              <h2>{{ directory.label }}</h2>
              <p class="tabular-nums">{{ directory.rows().length }}</p>
            </div>
            <button type="button" class="transport-secondary" (click)="openDirectory(directoryForm, directory.key)">
              <app-icon name="plus" cls="w-3.5 h-3.5" /> Add {{ directory.singular }}
            </button>
          </div>
        }
      </section>

      <dialog #directoryForm class="transport-dialog bg-white border border-slate-200" aria-labelledby="directory-title">
        <form ngNativeValidate (submit)="saveDirectory($event, directoryForm)" class="space-y-4">
          <h2 id="directory-title" class="transport-title">Add {{ activeDirectory().singular }}</h2>
          @switch (directoryKind()) {
            @case ('transporter') {
              <label>Transporter name<input required [(ngModel)]="trForm.name" name="transporterName" placeholder="e.g. Sahyadri Logistics" /></label>
              <label>Transporter code<input required [(ngModel)]="trForm.code" name="transporterCode" placeholder="e.g. TR-001" /></label>
            }
            @case ('vehicle') {
              <label>Vehicle registration<input required [(ngModel)]="vehForm.vehicleNumber" name="registration" placeholder="e.g. MH 12 AB 1234" /></label>
              <label>Vehicle type<select [(ngModel)]="vehForm.vehicleType" name="vehicleType">
                <option value="TRUCK">Truck</option><option value="TEMPO">Tempo</option><option value="CONTAINER">Container</option>
              </select></label>
            }
            @case ('driver') {
              <label>Full name<input required [(ngModel)]="drvForm.name" name="driverName" placeholder="e.g. Rajesh Patil" /></label>
              <label>Mobile number<input required type="tel" [(ngModel)]="drvForm.mobile" name="mobile" placeholder="e.g. 98765 43210" /></label>
              <label>Driving licence number<input required [(ngModel)]="drvForm.licenceNumber" name="licence" placeholder="e.g. MH12 20180001234" /></label>
            }
          }
          @if (directoryError()) { <p role="alert" class="text-red-700">{{ directoryError() }}</p> }
          <div class="flex justify-end gap-2">
            <button type="button" class="transport-secondary" (click)="directoryForm.close()">Cancel</button>
            <button type="submit" class="transport-primary" [disabled]="savingDirectory()">Save {{ activeDirectory().singular }}</button>
          </div>
        </form>
      </dialog>

      <dialog #shipmentForm class="transport-dialog shipment-dialog bg-white border border-slate-200" aria-labelledby="shipment-title">
          <h2 id="shipment-title" class="transport-title mb-4">New shipment</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-600 mb-1">Shipment Date</label>
              <input type="date" [(ngModel)]="shpForm.shipmentDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Dispatch Location</label>
              <input [(ngModel)]="shpForm.dispatchLocation" placeholder="e.g. Bhiwandi Warehouse" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Destination Location</label>
              <input [(ngModel)]="shpForm.destinationLocation" placeholder="e.g. Pune Distribution Centre" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Distance (km)</label>
              <input type="number" min="0" [(ngModel)]="shpForm.approximateDistanceKm" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Transporter</label>
              <select [(ngModel)]="shpForm.transporterId" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                <option [ngValue]="null">-- Select Transporter --</option>
                @for (t of transporters(); track t.id) {
                  <option [ngValue]="t.id">{{ t.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Vehicle</label>
              <select [(ngModel)]="shpForm.vehicleId" class="w-full rounded border border-slate-300 px-2.5 py-1.5">
                <option [ngValue]="null">-- Select Vehicle --</option>
                @for (v of vehicles(); track v.id) {
                  <option [ngValue]="v.id">{{ v.vehicleNumber }} ({{ v.vehicleType }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Freight (₹)</label>
              <input type="number" min="0" [(ngModel)]="shpForm.freightAmount" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div class="sm:col-span-2 flex items-end justify-end gap-2">
              <button type="button" (click)="shipmentForm.close()" class="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="button" (click)="createShipment(shipmentForm)" [disabled]="savingShipment()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">
                <app-icon name="check" cls="w-3.5 h-3.5" />
                <span>Create Shipment</span>
              </button>
            </div>
          </div>
        @if (shipmentError()) { <p role="alert" class="mt-3 text-red-700">{{ shipmentError() }}</p> }
      </dialog>

      <section class="bg-white border border-slate-200 rounded-md">
        <div class="shipment-toolbar">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="transport-title">Shipments</h2>
            @if (tenant.activeFy(); as fy) { <span class="text-slate-500 tabular-nums">{{ fy.label }}</span> }
          </div>
          <div class="shipment-filters">
            <label>Search<input type="search" placeholder="Shipment number or route" [ngModel]="query()" (ngModelChange)="query.set($event)" /></label>
            <label>From<input type="date" [ngModel]="fromDate()" (ngModelChange)="fromDate.set($event)" /></label>
            <label>To<input type="date" [ngModel]="toDate()" (ngModelChange)="toDate.set($event)" /></label>
          </div>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Shipment status">
            @for (option of statuses; track option) {
              <button type="button" class="shipment-filter" [attr.aria-pressed]="status() === option" (click)="status.set(option)">{{ option }}</button>
            }
          </div>
        </div>
        @if (loading()) { <p class="shipment-empty" role="status">Loading shipments...</p> }
        @else if (loadError()) {
          <div class="shipment-empty" role="alert">{{ loadError() }} <button class="transport-secondary" (click)="loadShipments()">Retry</button></div>
        } @else if (!filteredShipments().length) {
          <div class="shipment-empty">
            <app-icon name="truck" cls="h-7 w-7 mx-auto text-slate-500" />
            @if (hasFilters()) {
              <h3>No matching shipments</h3>
              <button type="button" class="transport-secondary" (click)="clearFilters()">Clear filters</button>
            } @else {
              <h3>No shipments recorded{{ tenant.activeFy() ? ' for ' + tenant.activeFy()?.label : '' }}</h3>
              <button type="button" class="transport-primary" (click)="openShipment(shipmentForm)">+ Create first shipment</button>
            }
          </div>
        } @else {
        <div class="overflow-x-auto">
        <table class="shipment-table w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Shipment #</th>
              <th class="px-3 py-2">Date</th>
              <th class="px-3 py-2">Route</th>
              <th class="px-3 py-2">Mode</th>
              <th class="px-3 py-2">Status</th>
              <th class="px-3 py-2 text-right">E-Way Bill</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (s of filteredShipments(); track s.id) {
              <tr>
                <td class="px-3 py-2 tabular-nums font-semibold">{{ s.shipmentNumber }}</td>
                <td class="px-3 py-2 tabular-nums whitespace-nowrap">{{ s.shipmentDate | companyDate }}</td>
                <td class="px-3 py-2">{{ s.dispatchLocation }} → {{ s.destinationLocation }}</td>
                <td class="px-3 py-2">{{ statusLabel(s.transportMode) }}</td>
                <td class="px-3 py-2"><span class="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">{{ statusLabel(s.status) }}</span></td>
                <td class="px-3 py-2 text-right">
                  <button
                    type="button"
                    (click)="submitEwb(s.id)"
                    class="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
                  >
                    <app-icon name="bolt" cls="w-3.5 h-3.5" />
                    <span>Check / Submit EWB</span>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
        </div>
        }
      </section>

      @if (ewbNotice()) {
        <div class="rounded border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">{{ ewbNotice() }}</div>
      }
    </div>
  `,
})
export class TransportationComponent implements OnInit {
  private readonly api = inject(ErpApiService);

  readonly transporters = signal<any[]>([]);
  readonly vehicles = signal<any[]>([]);
  readonly drivers = signal<any[]>([]);
  readonly shipments = signal<any[]>([]);
  readonly tenant = inject(TenantStore);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly directoryError = signal('');
  readonly shipmentError = signal('');
  readonly savingDirectory = signal(false);
  readonly savingShipment = signal(false);
  readonly pendingBills = signal<number[]>([]);
  readonly query = signal('');
  readonly fromDate = signal('');
  readonly toDate = signal('');
  readonly statuses = ['All', 'In transit', 'Delivered', 'E-way pending'] as const;
  readonly status = signal<(typeof this.statuses)[number]>('All');
  readonly directoryKind = signal<'transporter' | 'vehicle' | 'driver'>('transporter');
  readonly directories = [
    { key: 'transporter', singular: 'transporter', label: 'Transporters', rows: this.transporters },
    { key: 'vehicle', singular: 'vehicle', label: 'Vehicles', rows: this.vehicles },
    { key: 'driver', singular: 'driver', label: 'Drivers', rows: this.drivers },
  ] as const;
  readonly activeDirectory = computed(() => this.directories.find(entry => entry.key === this.directoryKind())!);
  readonly hasFilters = computed(() => !!(this.query().trim() || this.fromDate() || this.toDate() || this.status() !== 'All'));
  readonly filteredShipments = computed(() => {
    const year = this.tenant.financialYearId();
    const query = this.query().trim().toLowerCase();
    const from = this.fromDate();
    const to = this.toDate();
    const status = this.status();
    const pending = new Set(this.pendingBills());
    return this.shipments().filter(row => {
      if (year != null && row.financialYearId !== year) return false;
      if ((from && row.shipmentDate < from) || (to && row.shipmentDate > to)) return false;
      if (status === 'In transit' && !['DISPATCHED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'VEHICLE_CHANGED'].includes(row.status)) return false;
      if (status === 'Delivered' && !['DELIVERED', 'PARTIALLY_DELIVERED'].includes(row.status)) return false;
      if (status === 'E-way pending' && row.status !== 'PENDING_EWAY_BILL' && !pending.has(row.id)) return false;
      return !query || [row.shipmentNumber, row.dispatchLocation, row.destinationLocation].some(value => value?.toLowerCase().includes(query));
    });
  });
  readonly ewbNotice = signal('');

  trForm = { code: '', name: '' };
  vehForm = { vehicleNumber: '', vehicleType: 'TRUCK' };
  drvForm = { name: '', mobile: '', licenceNumber: '' };
  shpForm: any = {
    shipmentDate: new Date().toISOString().slice(0, 10),
    shipmentType: 'OUTBOUND',
    dispatchLocation: 'Head Office Warehouse',
    destinationLocation: '',
    transporterId: null,
    vehicleId: null,
    approximateDistanceKm: 100,
    freightAmount: 0,
    freightPaidBy: 'SELLER',
    invoices: [],
    items: [],
  };

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.api.getTransporters().subscribe({ next: (d) => this.transporters.set(d) });
    this.api.getVehicles().subscribe({ next: (d) => this.vehicles.set(d) });
    this.api.getDrivers().subscribe({ next: (d) => this.drivers.set(d) });
    this.loadShipments();
    this.loadPendingBills();
  }

  loadShipments(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.api.getShipments().subscribe({
      next: rows => { this.shipments.set(rows); this.loading.set(false); },
      error: () => { this.loadError.set('Could not load shipments.'); this.loading.set(false); },
    });
  }

  private loadPendingBills(): void {
    this.api.getEWayBills().subscribe({
      next: rows => this.pendingBills.set(rows.filter(row => row.ewayBillRequired && row.status === 'PENDING_SUBMISSION')
        .map(row => row.shipmentId)),
      error: () => this.ewbNotice.set('Could not refresh e-way bill status.'),
    });
  }

  statusLabel(status: string): string {
    const label = status.toLowerCase().replaceAll('_', ' ');
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  clearFilters(): void {
    this.query.set('');
    this.fromDate.set('');
    this.toDate.set('');
    this.status.set('All');
  }

  openDirectory(dialog: HTMLDialogElement, kind: 'transporter' | 'vehicle' | 'driver'): void {
    if (this.savingDirectory()) return;
    this.directoryKind.set(kind);
    this.directoryError.set('');
    dialog.showModal();
  }

  saveDirectory(event: Event, dialog: HTMLDialogElement): void {
    event.preventDefault();
    if (this.savingDirectory()) return;
    const kind = this.directoryKind();
    let request: Observable<any>;
    switch (kind) {
      case 'transporter': request = this.api.createTransporter(this.trForm); break;
      case 'vehicle': request = this.api.createVehicle(this.vehForm); break;
      case 'driver': request = this.api.createDriver(this.drvForm); break;
    }
    this.savingDirectory.set(true);
    this.directoryError.set('');
    request.subscribe({
      next: row => {
        switch (kind) {
          case 'transporter':
            this.transporters.update(rows => [...rows, row]);
            this.trForm = { code: '', name: '' };
            break;
          case 'vehicle':
            this.vehicles.update(rows => [...rows, row]);
            this.vehForm = { vehicleNumber: '', vehicleType: 'TRUCK' };
            break;
          case 'driver':
            this.drivers.update(rows => [...rows, row]);
            this.drvForm = { name: '', mobile: '', licenceNumber: '' };
            break;
        }
        this.savingDirectory.set(false);
        dialog.close();
      },
      error: err => {
        this.directoryError.set(err?.error?.message || 'Could not save the directory entry.');
        this.savingDirectory.set(false);
      },
    });
  }

  openShipment(dialog: HTMLDialogElement): void {
    if (this.savingShipment()) return;
    const year = this.tenant.activeFy();
    if (year && (this.shpForm.shipmentDate < year.startDate || this.shpForm.shipmentDate > year.endDate)) {
      this.shpForm.shipmentDate = year.endDate;
    }
    this.shipmentError.set('');
    dialog.showModal();
  }

  createShipment(dialog: HTMLDialogElement): void {
    if (this.savingShipment()) return;
    this.shipmentError.set('');
    if (!this.shpForm.shipmentDate || !this.shpForm.dispatchLocation.trim() || !this.shpForm.destinationLocation.trim()) {
      this.shipmentError.set('Enter the shipment date, dispatch location, and destination.');
      return;
    }
    this.savingShipment.set(true);
    this.api.createShipment(this.shpForm).subscribe({
      next: () => {
        this.savingShipment.set(false);
        this.clearFilters();
        dialog.close();
        this.loadShipments();
        this.loadPendingBills();
      },
      error: err => {
        this.shipmentError.set(err?.error?.message || 'Could not create the shipment.');
        this.savingShipment.set(false);
      },
    });
  }

  submitEwb(shipmentId: number): void {
    this.api.submitEWayBill(shipmentId).subscribe({
      next: res => { this.loadPendingBills(); this.ewbNotice.set(`E-Way Bill: ${res.status} — ${res.errorMessage || res.ewbNumber || res.exemptionReason || ''}`); },
      error: err => this.ewbNotice.set(err?.error?.message || 'Could not submit the e-way bill.'),
    });
  }
}
