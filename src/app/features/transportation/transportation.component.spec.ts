import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ErpApiService } from '../../core/api/erp-api.service';
import { TenantStore } from '../../core/tenant/tenant.store';
import { TransportationComponent } from './transportation.component';

it('filters the shipment register by financial year, route, date and e-way bill status', () => {
  const pending = { id: 1, financialYearId: 7, shipmentNumber: 'SHP-001', shipmentDate: '2026-06-15',
    dispatchLocation: 'Bhiwandi', destinationLocation: 'Pune', transportMode: 'ROAD', status: 'DRAFT' };
  TestBed.configureTestingModule({
    imports: [TransportationComponent],
    providers: [{ provide: ErpApiService, useValue: {
      getTransporters: () => of([]), getVehicles: () => of([]), getDrivers: () => of([]),
      getShipments: () => of([pending, { ...pending, id: 2, shipmentNumber: 'SHP-002', financialYearId: 6 }]),
      getEWayBills: () => of([{ shipmentId: 1, ewayBillRequired: true, status: 'PENDING_SUBMISSION' }]),
    } }],
  });
  TestBed.inject(TenantStore).setFinancialYears([
    { id: 7, label: 'FY 2026-27', startDate: '2026-04-01', endDate: '2027-03-31', active: true, locked: false },
  ]);
  const fixture = TestBed.createComponent(TransportationComponent);
  fixture.detectChanges();
  const screen = fixture.componentInstance;
  screen.status.set('E-way pending');
  screen.query.set('pune');
  expect(screen.filteredShipments().map(row => row.shipmentNumber)).toEqual(['SHP-001']);
  screen.fromDate.set('2026-07-01');
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('No matching shipments');
  screen.clearFilters();
  screen.shipments.set([]);
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('No shipments recorded for FY 2026-27');
});
