import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModifierWorkflow2Component } from './modifier-workflow2.component';

describe('ModifierWorkflow2Component', () => {
  let component: ModifierWorkflow2Component;
  let fixture: ComponentFixture<ModifierWorkflow2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModifierWorkflow2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModifierWorkflow2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
