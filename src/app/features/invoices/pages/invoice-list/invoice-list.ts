import { CommonModule } from '@angular/common';
import { Component, inject, Signal } from '@angular/core';
import { Header } from '../../../../shared/layout/header/header';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/layout/breadcrumb/breadcrumb';
import { InvoiceFilters } from '../../components/invoice-filters/invoice-filters';
import { InvoiceTable } from '../../components/invoice-table/invoice-table';
import { InvoiceService } from '../../../../core/services/invoice';
import { Invoice } from '../../../../core/models/invoice';

@Component({
  selector: 'app-invoice-list',
  imports: [
    CommonModule,
    Header,
    Breadcrumb,
    InvoiceFilters,
    InvoiceTable
  ],
  templateUrl: './invoice-list.html',
  styleUrl: './invoice-list.scss',
})
export class InvoiceList {

  private invoiceService = inject(InvoiceService);
  
  // Using Angular Signal for reactive data
  invoices: Signal<Invoice[]> = this.invoiceService.invoices;

  breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Informations factures' }
  ];

  ngOnInit(): void {
    // Component initialization logic
    // In a real app, you might trigger data fetching here
  }

}
