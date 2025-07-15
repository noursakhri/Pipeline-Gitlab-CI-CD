import { TestBed } from '@angular/core/testing';

import { ActionHistoriqueService } from './action-historique.service';

describe('ActionHistoriqueService', () => {
  let service: ActionHistoriqueService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ActionHistoriqueService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
