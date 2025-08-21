import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorTableCase2Component } from './vendor-table-case2.component';

describe('VendorTableCase2Component', () => {
  let component: VendorTableCase2Component;
  let fixture: ComponentFixture<VendorTableCase2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorTableCase2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorTableCase2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
