import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ErpApiService {
  private readonly http = inject(HttpClient);

  // --- Companies ---
  createCompany(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/companies', body);
  }
  getCurrentCompany(): Observable<any> {
    return this.http.get('/api/v1/companies/current');
  }
  updateCurrentCompany(body: Record<string, unknown>): Observable<any> {
    return this.http.put('/api/v1/companies/current', body);
  }
  lockCurrentCompany(locked: boolean): Observable<any> {
    return this.http.post(`/api/v1/companies/current/lock?locked=${locked}`, {});
  }
  getBranches(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/companies/current/branches');
  }
  createBranch(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/companies/current/branches', body);
  }
  getFinancialYears(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/companies/current/financial-years');
  }
  createFinancialYear(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/companies/current/financial-years', body);
  }
  lockFinancialYear(fyId: number, locked: boolean): Observable<any> {
    return this.http.post(`/api/v1/companies/current/financial-years/${fyId}/lock?locked=${locked}`, {});
  }

  // --- Dashboard & AI ---
  getDashboard(): Observable<any> {
    return this.http.get('/api/v1/operations/dashboard');
  }
  askAi(question: string): Observable<{ question: string; answer: string; sources: string[] }> {
    return this.http.post<{ question: string; answer: string; sources: string[] }>(
      '/api/v1/operations/ai/query',
      { question }
    );
  }
  downloadTrialBalanceExcel(asOfDate?: string): Observable<Blob> {
    return this.http.get('/api/v1/operations/exports/trial-balance.xlsx', { responseType: 'blob', params: asOfDate ? { asOfDate } : {} });
  }

  // --- Accounting ---
  getAccountGroups(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/accounting/groups');
  }
  getLedgers(search = ''): Observable<any[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<any[]>('/api/v1/accounting/ledgers', { params });
  }
  createLedger(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/accounting/ledgers', body);
  }
  updateLedger(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/accounting/ledgers/${id}`, body);
  }
  deleteLedger(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/accounting/ledgers/${id}`);
  }
  getVoucherTypes(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/accounting/voucher-types');
  }
  getVouchers(page = 0, size = 50): Observable<any> {
    return this.http.get('/api/v1/accounting/vouchers', {
      params: new HttpParams().set('page', page).set('size', size),
    });
  }
  createVoucher(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/accounting/vouchers', body);
  }
  reverseVoucher(id: number): Observable<any> {
    return this.http.post(`/api/v1/accounting/vouchers/${id}/reverse`, {});
  }
  getTrialBalance(asOfDate?: string): Observable<any> {
    const params = asOfDate ? new HttpParams().set('asOfDate', asOfDate) : undefined;
    return this.http.get('/api/v1/accounting/reports/trial-balance', { params });
  }
  getProfitLoss(toDate?: string): Observable<any> {
    return this.http.get('/api/v1/accounting/reports/profit-loss', { params: toDate ? { toDate } : {} });
  }
  getBalanceSheet(asOfDate?: string): Observable<any> {
    return this.http.get('/api/v1/accounting/reports/balance-sheet', { params: asOfDate ? { asOfDate } : {} });
  }
  getDayBook(date: string): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/accounting/reports/day-book', {
      params: { fromDate: date, toDate: date },
    });
  }
  getLedgerStatement(ledgerId: number): Observable<any> {
    return this.http.get(`/api/v1/accounting/reports/ledgers/${ledgerId}/statement`);
  }

  // --- Parties ---
  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/parties/customers');
  }
  createCustomer(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/parties/customers', body);
  }
  updateCustomer(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/parties/customers/${id}`, body);
  }
  getCustomerOutstanding(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/parties/customers/outstanding');
  }
  getSuppliers(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/parties/suppliers');
  }
  createSupplier(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/parties/suppliers', body);
  }
  updateSupplier(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/parties/suppliers/${id}`, body);
  }
  getSupplierOutstanding(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/parties/suppliers/outstanding');
  }

  // --- Inventory ---
  getProducts(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/inventory/products');
  }
  createProduct(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/inventory/products', body);
  }
  updateProduct(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/inventory/products/${id}`, body);
  }
  getUnits(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/inventory/units');
  }
  getWarehouses(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/inventory/warehouses');
  }
  getStockSummary(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/inventory/summary');
  }
  transferStock(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/inventory/transfers', body);
  }

  // --- Sales & Purchases ---
  getSalesInvoices(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/sales/invoices');
  }
  createSalesInvoice(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/sales/invoices', body);
  }
  updateSalesInvoice(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/sales/invoices/${id}`, body);
  }
  cancelSalesInvoice(id: number): Observable<any> {
    return this.http.post(`/api/v1/sales/invoices/${id}/cancel`, {});
  }
  downloadInvoicePdf(id: number): Observable<Blob> {
    return this.http.get(`/api/v1/sales/invoices/${id}/pdf`, { responseType: 'blob' });
  }
  submitEInvoice(id: number): Observable<any> {
    return this.http.post(`/api/v1/sales/invoices/${id}/einvoice`, {});
  }
  getPurchaseInvoices(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/purchases/invoices');
  }
  createPurchaseInvoice(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/purchases/invoices', body);
  }
  updatePurchaseInvoice(id: number, body: Record<string, unknown>): Observable<any> {
    return this.http.put(`/api/v1/purchases/invoices/${id}`, body);
  }

  // --- GST & Tax ---
  getTaxRates(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/tax/rates');
  }
  getTaxRules(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/tax/rules');
  }
  getGstSummary(): Observable<any> {
    return this.http.get('/api/v1/tax/gstr-summary');
  }

  // --- Transportation ---
  getTransporters(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/transport/transporters');
  }
  createTransporter(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/transport/transporters', body);
  }
  getVehicles(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/transport/vehicles');
  }
  createVehicle(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/transport/vehicles', body);
  }
  getDrivers(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/transport/drivers');
  }
  createDriver(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/transport/drivers', body);
  }
  getShipments(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/transport/shipments');
  }
  createShipment(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/transport/shipments', body);
  }
  submitEWayBill(shipmentId: number): Observable<any> {
    return this.http.post(`/api/v1/transport/shipments/${shipmentId}/eway-bill/submit`, {});
  }
  getEWayBills(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/transport/eway-bills');
  }

  // --- Banking ---
  getBankAccounts(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/banking/accounts');
  }
  createBankAccount(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/banking/accounts', body);
  }
  getPayments(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/banking/payments');
  }
  recordPayment(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/banking/payments', body);
  }
  getReceipts(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/banking/receipts');
  }
  recordReceipt(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/banking/receipts', body);
  }

  // --- Operations & Admin ---
  getEmployees(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/operations/employees');
  }
  createEmployee(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/operations/employees', body);
  }
  getSalaries(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/operations/salaries');
  }
  processSalary(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/operations/salaries', body);
  }
  getAssets(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/operations/assets');
  }
  createAsset(body: Record<string, unknown>): Observable<any> {
    return this.http.post('/api/v1/operations/assets', body);
  }
  getBoms(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/operations/boms');
  }
  getProductionOrders(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/operations/production-orders');
  }
  getAuditLogs(): Observable<any> {
    return this.http.get('/api/v1/admin/audit-logs');
  }
  getCompanyUsers(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/admin/users');
  }
  getRoles(): Observable<any[]> {
    return this.http.get<any[]>('/api/v1/admin/roles');
  }

  // --- Data Import & Export (CSV / JSON) ---
  previewImport(body: { entityType: string; format: string; content: string; columnMapping?: Record<string, string> }): Observable<any> {
    return this.http.post('/api/v1/data/import/preview', body);
  }
  commitImport(body: { entityType: string; format: string; content: string; columnMapping?: Record<string, string> }): Observable<any> {
    return this.http.post('/api/v1/data/import/commit', body);
  }
  exportData(entity: string, format: 'CSV' | 'JSON'): Observable<Blob> {
    return this.http.get(`/api/v1/data/export?entity=${entity}&format=${format}`, { responseType: 'blob' });
  }
  getImportTemplate(entity: string, format: 'CSV' | 'JSON'): Observable<string> {
    return this.http.get(`/api/v1/data/template?entity=${entity}&format=${format}`, { responseType: 'text' });
  }
}
