import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocarchivesComponent } from './docarchives.component';

describe('DocarchivesComponent', () => {
  let component: DocarchivesComponent;
  let fixture: ComponentFixture<DocarchivesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocarchivesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocarchivesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
