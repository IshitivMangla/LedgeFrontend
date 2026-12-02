import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TenantStore } from '../../core/tenant/tenant.store';
import { StatementsComponent } from './statements.component';

describe('Financial statements', () => {
  it('updates displayed dates when the company saves a different date format', () => {
    TestBed.configureTestingModule({
      imports: [StatementsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const tenant = TestBed.inject(TenantStore);
    const company = { id: 17, code: 'CO', name: 'Example', stateName: 'Haryana',
      stateCode: '06', baseCurrency: 'INR', dateFormat: 'dd-MM-yyyy' };
    tenant.setCompanies([company]);
    const fixture = TestBed.createComponent(StatementsComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(req => req.url.endsWith('/trial-balance')).flush({ asOfDate: '2026-12-02', rows: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('02-12-2026');
    tenant.updateCompany({ ...company, dateFormat: 'yyyy-MM-dd' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('2026-12-02');
    http.verify();
    tenant.setCompanies([]);
  });

  it('cancels superseded reports and searches the selected posting date', async () => {
    TestBed.configureTestingModule({
      imports: [StatementsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(StatementsComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    const balance = http.expectOne(req => req.url.endsWith('/trial-balance'));
    const screen = fixture.componentInstance;
    screen.asOfDate.set('2026-06-01');
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    buttons.find(button => button.textContent.trim() === 'Day Book')!.click();
    fixture.detectChanges();
    expect(balance.cancelled).toBe(true);
    const day = http.expectOne(req => req.url.endsWith('/day-book'));
    expect(day.request.params.get('fromDate')).toBe('2026-06-01');
    expect(day.request.params.get('toDate')).toBe('2026-06-01');
    day.flush([{ id: 5, voucherNumber: 'JV-018', narration: 'Rent', totalDebit: 80, totalCredit: 80,
      lines: [{ id: 8, ledger: { name: 'Rent expense' }, debitAmount: 80, creditAmount: 0 }] }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('JV-018');
    fixture.nativeElement.querySelector('tbody button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Rent expense');
    screen.query.set('missing');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No matching vouchers');
    buttons.find(button => button.textContent.trim() === 'Balance Sheet')!.click();
    fixture.detectChanges();
    const sheet = http.expectOne(req => req.url.endsWith('/balance-sheet'));
    expect(sheet.request.params.get('asOfDate')).toBe('2026-06-01');
    sheet.flush({ assets: [], liabilitiesAndCapital: [] });
    http.verify();
  });
});
