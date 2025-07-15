import { TestBed } from '@angular/core/testing';

import { RsetpasswordService } from './Rsetpassword.service';

describe('AuthService', () => {
  let service: RsetpasswordService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RsetpasswordService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
