import { Component, Input, signal } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-collapsible',
  imports: [],
  templateUrl: './collapsible.html',
  styleUrl: './collapsible.scss',
  animations: [
    trigger('collapse', [
      state('false', style({ height: '0', overflow: 'hidden', opacity: '0' })),
      state('true', style({ height: '*', overflow: 'visible', opacity: '1' })),
      transition('false <=> true', animate('200ms ease-out'))
    ])
  ]
})
export class Collapsible {

  @Input() title = '';
  @Input() defaultOpen = false;

  isOpen = signal(this.defaultOpen);

  toggle(): void {
    this.isOpen.update(value => !value);
  }

}
