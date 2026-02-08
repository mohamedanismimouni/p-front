import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-card-header',
  imports: [],
  templateUrl: './data-card-header.html',
  styleUrl: './data-card-header.scss',
})
export class DataCardHeader {

  @Input() title = '';
  @Input() subtitle = '';
  @Input() class = '';
  @Input() hasAction = false;

}
