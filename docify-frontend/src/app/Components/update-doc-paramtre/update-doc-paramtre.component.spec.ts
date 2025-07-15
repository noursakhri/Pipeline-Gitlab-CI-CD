import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateDocParamtreComponent } from './update-doc-paramtre.component';

describe('UpdateDocParamtreComponent', () => {
  let component: UpdateDocParamtreComponent;
  let fixture: ComponentFixture<UpdateDocParamtreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateDocParamtreComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateDocParamtreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
