import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataFieldInput } from './data-field-input';

describe('DataFieldInput', () => {
  let component: DataFieldInput;
  let fixture: ComponentFixture<DataFieldInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataFieldInput]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataFieldInput);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
