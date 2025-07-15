import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsParametresComponent } from './documents-parametres.component';

describe('DocumentsParametresComponent', () => {
  let component: DocumentsParametresComponent;
  let fixture: ComponentFixture<DocumentsParametresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsParametresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsParametresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
