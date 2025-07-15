import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmationSoumissionComponent } from './confirmation-soumission.component';

describe('ConfirmationSoumissionComponent', () => {
  let component: ConfirmationSoumissionComponent;
  let fixture: ComponentFixture<ConfirmationSoumissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmationSoumissionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmationSoumissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
