import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateSubmissionLinkComponent } from './generate-submission-link.component';

describe('GenerateSubmissionLinkComponent', () => {
  let component: GenerateSubmissionLinkComponent;
  let fixture: ComponentFixture<GenerateSubmissionLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateSubmissionLinkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerateSubmissionLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
