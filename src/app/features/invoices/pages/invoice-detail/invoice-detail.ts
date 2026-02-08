import { Component, OnInit, ChangeDetectionStrategy, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Collapsible } from '../../../../shared/components/collapsible/collapsible';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { DataFieldInput } from '../../../../shared/components/data-field-input/data-field-input';
import { DataCardHeader } from '../../../../shared/components/data-card-header/data-card-header';
import { DataCard } from '../../../../shared/components/data-card/data-card';
import { Button } from '../../../../shared/components/button/button';
import { Breadcrumb, BreadcrumbItem } from '../../../../shared/layout/breadcrumb/breadcrumb';
import { Header } from '../../../../shared/layout/header/header';
import { InvoiceService } from '../../../../core/services/invoice';
import { InvoiceDetail as InvoiceDetailModel } from '../../../../core/models/invoice';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    Header,
    Breadcrumb,
    Button,
    DataCard,
    DataCardHeader,
    DataFieldInput,
    StatusBadge,
    Collapsible
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-detail.html',
  styles: []
})
export class InvoiceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private invoiceService = inject(InvoiceService);

  invoice = signal<InvoiceDetailModel | null>(null);
  
  breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Informations factures', href: '/' },
    { label: 'Détail de la facture' }
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const invoiceData = this.invoiceService.getInvoiceById(id);
      this.invoice.set(invoiceData);
    }
  }

  trackByCommentIndex(index: number): number {
    return index;
  }

  trackByHistoryId(index: number, item: any): number {
    return item.id;
  }
}
