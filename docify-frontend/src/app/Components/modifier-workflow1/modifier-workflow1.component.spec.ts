import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModifierWorkflow1Component } from './modifier-workflow1.component';

describe('ModifierWorkflow1Component', () => {
  let component: ModifierWorkflow1Component;
  let fixture: ComponentFixture<ModifierWorkflow1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModifierWorkflow1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModifierWorkflow1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
