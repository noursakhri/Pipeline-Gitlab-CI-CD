import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoumissionDocumentsComponent } from './soumission-documents.component';

describe('SoumissionDocumentsComponent', () => {
  let component: SoumissionDocumentsComponent;
  let fixture: ComponentFixture<SoumissionDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoumissionDocumentsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoumissionDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
