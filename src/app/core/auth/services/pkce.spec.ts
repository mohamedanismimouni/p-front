import { TestBed } from '@angular/core/testing';

import { Pkce } from './pkce';

describe('Pkce', () => {
  let service: Pkce;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Pkce);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
