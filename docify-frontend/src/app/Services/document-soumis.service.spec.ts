import { TestBed } from '@angular/core/testing';

import { DocumentSoumisService } from './document-soumis.service';

describe('DocumentSoumisService', () => {
  let service: DocumentSoumisService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocumentSoumisService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
