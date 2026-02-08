import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-field-input',
  imports: [],
  templateUrl: './data-field-input.html',
  styleUrl: './data-field-input.scss',
})
export class DataFieldInput {
  
  @Input() label = '';
  @Input() value = '';
  @Input() disabled = true;
  @Input() class = '';

}
