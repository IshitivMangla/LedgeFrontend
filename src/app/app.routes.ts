import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { AppShellComponent } from './shared/layout/app-shell.component';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'accounting/ledgers', loadComponent: () => import('./features/accounting/ledgers.component').then(m => m.LedgersComponent) },
      { path: 'accounting/vouchers', loadComponent: () => import('./features/accounting/vouchers.component').then(m => m.VouchersComponent) },
      { path: 'accounting/statements', loadComponent: () => import('./features/accounting/statements.component').then(m => m.StatementsComponent) },
      { path: 'sales/customers', loadComponent: () => import('./features/sales/customers.component').then(m => m.CustomersComponent) },
      { path: 'sales/invoices', loadComponent: () => import('./features/sales/sales-invoices.component').then(m => m.SalesInvoicesComponent) },
      { path: 'purchases/suppliers', loadComponent: () => import('./features/purchases/suppliers.component').then(m => m.SuppliersComponent) },
      { path: 'purchases/invoices', loadComponent: () => import('./features/purchases/purchase-invoices.component').then(m => m.PurchaseInvoicesComponent) },
      { path: 'inventory', loadComponent: () => import('./features/inventory/inventory.component').then(m => m.InventoryComponent) },
      { path: 'gst', loadComponent: () => import('./features/gst/gst.component').then(m => m.GstComponent) },
      { path: 'transportation', loadComponent: () => import('./features/transportation/transportation.component').then(m => m.TransportationComponent) },
      { path: 'banking', loadComponent: () => import('./features/banking/banking.component').then(m => m.BankingComponent) },
      { path: 'operations', pathMatch: 'full', redirectTo: 'operations/payroll' },
      { path: 'operations/payroll', loadComponent: () => import('./features/operations/operations.component').then(m => m.OperationsComponent), data: { section: 'Payroll' } },
      { path: 'operations/manufacturing', loadComponent: () => import('./features/operations/operations.component').then(m => m.OperationsComponent), data: { section: 'Manufacturing' } },
      { path: 'operations/assets', loadComponent: () => import('./features/operations/operations.component').then(m => m.OperationsComponent), data: { section: 'Fixed Assets' } },
      { path: 'admin', loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
