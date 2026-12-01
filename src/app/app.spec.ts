import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { TenantStore } from './core/tenant/tenant.store';

describe('App & TenantStore', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app shell router', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should manage active company and branch signals', () => {
    const store = TestBed.inject(TenantStore);
    store.setCompanies([
      { id: 1, code: 'C1', name: 'Demo Co', stateName: 'Maharashtra', stateCode: '27', baseCurrency: 'INR' },
    ]);
    expect(store.companyId()).toBe(1);
    store.setBranches([
      { id: 10, code: 'HO', name: 'Head Office', headOffice: true },
    ]);
    expect(store.branchId()).toBe(10);
  });
});
