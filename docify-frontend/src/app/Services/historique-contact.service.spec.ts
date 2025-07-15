import { TestBed } from '@angular/core/testing';

import { HistoriqueContactService } from './historique-contact.service';

describe('HistoriqueContactService', () => {
  let service: HistoriqueContactService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HistoriqueContactService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
