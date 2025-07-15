import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoWorkflowComponent } from './info-workflow.component';

describe('InfoWorkflowComponent', () => {
  let component: InfoWorkflowComponent;
  let fixture: ComponentFixture<InfoWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoWorkflowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InfoWorkflowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
