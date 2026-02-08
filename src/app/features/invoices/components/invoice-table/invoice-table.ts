import { Component, Input } from '@angular/core';
import { Checkbox } from '../../../../shared/components/checkbox/checkbox';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { Button } from '../../../../shared/components/button/button';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getPhaseInfo, Invoice } from '../../../../core/models/invoice';

@Component({
  selector: 'app-invoice-table',
  imports: [
    CommonModule,
    RouterLink,
    Button,
    StatusBadge,
    Checkbox
  ],
  templateUrl: './invoice-table.html',
  styleUrl: './invoice-table.scss',
})
export class InvoiceTable {

  @Input() invoices: Invoice[] = [];

  trackByInvoiceId(index: number, invoice: Invoice): string {
    return invoice.id;
  }

  getPhaseLabel(phase: string): string {
    return getPhaseInfo(phase as any).label;
  }

  getPhaseVariant(phase: string): any {
    return getPhaseInfo(phase as any).variant;
  }

}
