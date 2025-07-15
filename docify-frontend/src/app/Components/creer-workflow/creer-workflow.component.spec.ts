import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreerWorkflowComponent } from './creer-workflow.component';

describe('CreerWorkflowComponent', () => {
  let component: CreerWorkflowComponent;
  let fixture: ComponentFixture<CreerWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreerWorkflowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreerWorkflowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
