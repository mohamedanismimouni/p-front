import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guards/auth-guard';

export const routes: Routes = [
    {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/invoices/pages/invoice-list/invoice-list')
      .then(m => m.InvoiceList)
  },
  {
    path: 'factures/:id',
    loadComponent: () => import('./features/invoices/pages/invoice-detail/invoice-detail')
      .then(m => m.InvoiceDetailComponent)
  }
];
