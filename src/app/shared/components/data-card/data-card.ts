import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-card',
  imports: [],
  templateUrl: './data-card.html',
  styleUrl: './data-card.scss',
})
export class DataCard {

  @Input() class = '';

  getCardClasses(): string {
    return `bg-card rounded-lg border border-border/60 shadow-card p-6 transition-shadow hover:shadow-card-hover ${this.class}`;
  }

}
