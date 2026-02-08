import { Component } from '@angular/core';
import { Button } from '../../../../shared/components/button/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-invoice-filters',
  imports: [CommonModule, Button],
  templateUrl: './invoice-filters.html',
  styleUrl: './invoice-filters.scss',
})
export class InvoiceFilters {

}
