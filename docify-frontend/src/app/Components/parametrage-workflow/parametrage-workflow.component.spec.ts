import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParametrageWorkflowComponent } from './parametrage-workflow.component';

describe('ParametrageWorkflowComponent', () => {
  let component: ParametrageWorkflowComponent;
  let fixture: ComponentFixture<ParametrageWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParametrageWorkflowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParametrageWorkflowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
