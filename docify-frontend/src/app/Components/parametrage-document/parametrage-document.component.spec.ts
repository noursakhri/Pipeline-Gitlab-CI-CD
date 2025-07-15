import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParametrageDocumentComponent } from './parametrage-document.component';

describe('ParametrageDocumentComponent', () => {
  let component: ParametrageDocumentComponent;
  let fixture: ComponentFixture<ParametrageDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParametrageDocumentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParametrageDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
