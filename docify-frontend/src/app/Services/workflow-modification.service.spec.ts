import { TestBed } from '@angular/core/testing';

import { WorkflowModificationService } from './workflow-modification.service';

describe('WorkflowModificationService', () => {
  let service: WorkflowModificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkflowModificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
