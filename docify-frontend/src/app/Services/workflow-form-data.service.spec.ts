import { TestBed } from '@angular/core/testing';

import { WorkflowFormDataService } from './workflow-form-data.service';

describe('WorkflowFormDataService', () => {
  let service: WorkflowFormDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkflowFormDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
