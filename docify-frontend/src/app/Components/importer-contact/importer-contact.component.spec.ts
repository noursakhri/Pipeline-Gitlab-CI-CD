import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImporterContactComponent } from './importer-contact.component';

describe('AddContactComponent', () => {
  let component: ImporterContactComponent;
  let fixture: ComponentFixture<ImporterContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImporterContactComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImporterContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
