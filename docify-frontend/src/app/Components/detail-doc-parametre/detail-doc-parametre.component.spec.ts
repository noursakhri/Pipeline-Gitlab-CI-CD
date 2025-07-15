import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailDocParametreComponent } from './detail-doc-parametre.component';

describe('DetailDocParametreComponent', () => {
  let component: DetailDocParametreComponent;
  let fixture: ComponentFixture<DetailDocParametreComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailDocParametreComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailDocParametreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
