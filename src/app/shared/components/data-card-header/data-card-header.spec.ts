import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataCardHeader } from './data-card-header';

describe('DataCardHeader', () => {
  let component: DataCardHeader;
  let fixture: ComponentFixture<DataCardHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataCardHeader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataCardHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
