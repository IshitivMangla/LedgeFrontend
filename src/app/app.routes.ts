import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { AppShellComponent } from './shared/layout/app-shell.component';
import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { LedgersComponent } from './features/accounting/ledgers.component';
import { VouchersComponent } from './features/accounting/vouchers.component';
import { StatementsComponent } from './features/accounting/statements.component';
import { CustomersComponent } from './features/sales/customers.component';
import { SalesInvoicesComponent } from './features/sales/sales-invoices.component';
import { SuppliersComponent } from './features/purchases/suppliers.component';
import { PurchaseInvoicesComponent } from './features/purchases/purchase-invoices.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { GstComponent } from './features/gst/gst.component';
import { TransportationComponent } from './features/transportation/transportation.component';
import { BankingComponent } from './features/banking/banking.component';
import { OperationsComponent } from './features/operations/operations.component';
import { AdminComponent } from './features/admin/admin.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'accounting/ledgers', component: LedgersComponent },
      { path: 'accounting/vouchers', component: VouchersComponent },
      { path: 'accounting/statements', component: StatementsComponent },
      { path: 'sales/customers', component: CustomersComponent },
      { path: 'sales/invoices', component: SalesInvoicesComponent },
      { path: 'purchases/suppliers', component: SuppliersComponent },
      { path: 'purchases/invoices', component: PurchaseInvoicesComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'gst', component: GstComponent },
      { path: 'transportation', component: TransportationComponent },
      { path: 'banking', component: BankingComponent },
      { path: 'operations', component: OperationsComponent },
      { path: 'admin', component: AdminComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
