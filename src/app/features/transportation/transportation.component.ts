import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
          <h1 class="text-base font-semibold text-slate-900">Transportation, Freight &amp; E-Way Bill</h1>
          <p class="text-xs text-slate-500">Manage transporters, vehicles, drivers, shipments, freight allocation &amp; E-Way Bills.</p>
        </div>
        <div class="flex gap-2">
          <button type="button" (click)="showShipmentForm.set(!showShipmentForm())" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer">
            <app-icon name="plus" cls="w-3.5 h-3.5" />
            <span>New Shipment</span>
          </button>
        </div>
      </div>

      <!-- Quick Masters Row -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div class="bg-white border border-slate-200 rounded-md p-3 space-y-2">
          <div class="font-semibold text-slate-800">Transporters ({{ transporters().length }})</div>
          <div class="flex gap-1.5">
            <input [(ngModel)]="trForm.code" placeholder="Code" class="w-20 rounded border border-slate-300 px-2 py-1" />
            <input [(ngModel)]="trForm.name" placeholder="Transporter Name" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1" />
            <button type="button" (click)="addTransporter()" class="rounded border border-slate-300 px-2.5 py-1 hover:bg-slate-100 cursor-pointer">Add</button>
          </div>
        </div>
        <div class="bg-white border border-slate-200 rounded-md p-3 space-y-2">
          <div class="font-semibold text-slate-800">Vehicles ({{ vehicles().length }})</div>
          <div class="flex gap-1.5">
            <input [(ngModel)]="vehForm.vehicleNumber" placeholder="MH12AB1234" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1" />
            <select [(ngModel)]="vehForm.vehicleType" class="rounded border border-slate-300 px-2 py-1">
              <option value="TRUCK">Truck</option>
              <option value="TEMPO">Tempo</option>
              <option value="CONTAINER">Container</option>
            </select>
            <button type="button" (click)="addVehicle()" class="rounded border border-slate-300 px-2.5 py-1 hover:bg-slate-100 cursor-pointer">Add</button>
          </div>
        </div>
        <div class="bg-white border border-slate-200 rounded-md p-3 space-y-2">
          <div class="font-semibold text-slate-800">Drivers ({{ drivers().length }})</div>
          <div class="flex gap-1.5">
            <input [(ngModel)]="drvForm.name" placeholder="Driver Name" class="flex-1 min-w-0 rounded border border-slate-300 px-2 py-1" />
            <input [(ngModel)]="drvForm.licenceNumber" placeholder="Licence #" class="w-28 rounded border border-slate-300 px-2 py-1" />
            <button type="button" (click)="addDriver()" class="rounded border border-slate-300 px-2.5 py-1 hover:bg-slate-100 cursor-pointer">Add</button>
          </div>
        </div>
      </div>

      @if (showShipmentForm()) {
        <div class="bg-white border border-slate-200 rounded-md p-4 space-y-3 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label class="block text-slate-600 mb-1">Shipment Date</label>
              <input type="date" [(ngModel)]="shpForm.shipmentDate" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Dispatch Location</label>
              <input [(ngModel)]="shpForm.dispatchLocation" placeholder="Dispatch Location" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block text-slate-600 mb-1">Destination Location</label>
              <input [(ngModel)]="shpForm.destinationLocation" placeholder="Destination Location" class="w-full rounded border border-slate-300 px-2.5 py-1.5" />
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
            <div class="flex items-end justify-end gap-2">
              <button type="button" (click)="showShipmentForm.set(false)" class="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="button" (click)="createShipment()" class="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3.5 py-1.5 text-white font-medium hover:bg-blue-700 cursor-pointer">
                <app-icon name="check" cls="w-3.5 h-3.5" />
                <span>Create Shipment</span>
              </button>
            </div>
          </div>
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <div class="px-3 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800">Shipments</div>
        <table class="w-full text-left text-xs">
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
            @for (s of shipments(); track s.id) {
              <tr>
                <td class="px-3 py-2 font-mono text-[11px] font-medium">{{ s.shipmentNumber }}</td>
                <td class="px-3 py-2">{{ s.shipmentDate | companyDate }}</td>
                <td class="px-3 py-2">{{ s.dispatchLocation }} → {{ s.destinationLocation }}</td>
                <td class="px-3 py-2">{{ s.transportMode }}</td>
                <td class="px-3 py-2"><span class="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">{{ s.status }}</span></td>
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
  readonly showShipmentForm = signal(false);
  readonly ewbNotice = signal('');

  trForm = { code: '', name: '' };
  vehForm = { vehicleNumber: '', vehicleType: 'TRUCK' };
  drvForm = { name: '', mobile: '9999999999', licenceNumber: '' };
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
    this.api.getShipments().subscribe({ next: (d) => this.shipments.set(d) });
  }

  addTransporter(): void {
    if (!this.trForm.code || !this.trForm.name) return;
    this.api.createTransporter(this.trForm).subscribe({
      next: () => {
        this.trForm = { code: '', name: '' };
        this.loadAll();
      },
    });
  }

  addVehicle(): void {
    if (!this.vehForm.vehicleNumber) return;
    this.api.createVehicle(this.vehForm).subscribe({
      next: () => {
        this.vehForm = { vehicleNumber: '', vehicleType: 'TRUCK' };
        this.loadAll();
      },
    });
  }

  addDriver(): void {
    if (!this.drvForm.name || !this.drvForm.licenceNumber) return;
    this.api.createDriver(this.drvForm).subscribe({
      next: () => {
        this.drvForm = { name: '', mobile: '9999999999', licenceNumber: '' };
        this.loadAll();
      },
    });
  }

  createShipment(): void {
    this.api.createShipment(this.shpForm).subscribe({
      next: () => {
        this.showShipmentForm.set(false);
        this.loadAll();
      },
    });
  }

  submitEwb(shipmentId: number): void {
    this.api.submitEWayBill(shipmentId).subscribe({
      next: (res) => this.ewbNotice.set(`E-Way Bill: ${res.status} — ${res.errorMessage || res.ewbNumber || res.exemptionReason || ''}`),
    });
  }
}
