import { Component, Input } from '@angular/core';

export type StatusBadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'pending';

@Component({
  selector: 'app-status-badge',
  imports: [],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {

  @Input() variant: StatusBadgeVariant = 'default';
  @Input() class = '';

  getBadgeClasses(): string {
    const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors';
    
    const variantClasses = {
      default: 'bg-secondary text-secondary-foreground',
      success: 'bg-success/10 text-success border border-success/20',
      warning: 'bg-warning/10 text-warning-foreground border border-warning/30',
      error: 'bg-destructive/10 text-destructive border border-destructive/20',
      info: 'bg-info/10 text-info border border-info/20',
      pending: 'bg-brand-gold/15 text-brand-navy border border-brand-gold/30'
    };
    
    return `${baseClasses} ${variantClasses[this.variant]} ${this.class}`;
  }

}
