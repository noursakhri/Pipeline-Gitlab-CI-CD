import { TestBed } from '@angular/core/testing';

import { ParametragedocumentService } from './parametragedocument.service';

describe('ParametragedocumentService', () => {
  let service: ParametragedocumentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParametragedocumentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
