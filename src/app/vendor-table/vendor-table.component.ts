import { CommonModule } from '@angular/common';
import { Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface VendorData {
  userId: string;
  vendorName: string;
  entityType: 'Business' | 'Individual' | '';
  description: string;
  dob: string;
  recipientTin: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  zipcode: string;
  country: string;
}

interface FormData {
  formType: 'MICS' | 'MIFS';
  userId: string;
  data: VendorData;
  selected: boolean;
}

@Component({
  selector: 'app-vendor-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-table.component.html',
  styleUrl: './vendor-table.component.css'
})
export class VendorTableComponent {
  // Signal for storing all form data
  private formsDataSignal = signal<FormData[]>([
    // User 1 - MICS and MIFS forms
    {
      formType: 'MICS',
      userId: 'user001',
      selected: false,
      data: {
        userId: 'user001',
        vendorName: 'ABC Corporation',
        entityType: '',
        description: '',
        dob: '',
        recipientTin: '',
        addressLine1: '123 Main Street',
        addressLine2: 'Suite 100',
        city: 'New York',
        zipcode: '10001',
        country: 'USA'
      }
    },
    {
      formType: 'MIFS',
      userId: 'user001',
      selected: false,
      data: {
        userId: 'user001',
        vendorName: 'ABC Corporation',
        entityType: '',
        description: '',
        dob: '',
        recipientTin: '',
        addressLine1: '123 Main Street',
        addressLine2: 'Suite 100',
        city: 'New York',
        zipcode: '10001',
        country: 'USA'
      }
    },
    // User 2 - MICS and MIFS forms
    {
      formType: 'MICS',
      userId: 'user002',
      selected: false,
      data: {
        userId: 'user002',
        vendorName: 'XYZ Services',
        entityType: '',
        description: '',
        dob: '',
        recipientTin: '',
        addressLine1: '456 Oak Avenue',
        addressLine2: '',
        city: 'Los Angeles',
        zipcode: '90210',
        country: 'USA'
      }
    },
    {
      formType: 'MIFS',
      userId: 'user002',
      selected: false,
      data: {
        userId: 'user002',
        vendorName: 'XYZ Services',
        entityType: '',
        description: '',
        dob: '',
        recipientTin: '',
        addressLine1: '456 Oak Avenue',
        addressLine2: '',
        city: 'Los Angeles',
        zipcode: '90210',
        country: 'USA'
      }
    }
  ]);

  // Computed signal for reactive access to forms data
  formsData = computed(() => this.formsDataSignal());

  constructor() {
    // Effect to log changes (optional, for debugging)
    effect(() => {
      console.log('Forms data updated:', this.formsData());
    });
  }

  // Helper method to update both MICS and MIFS forms for a user
  private updateBothForms(userId: string, updateFn: (data: VendorData) => void): void {
    this.formsDataSignal.update(forms => {
      return forms.map(form => {
        if (form.userId === userId) {
          const updatedData = { ...form.data };
          updateFn(updatedData);
          return { ...form, data: updatedData };
        }
        return form;
      });
    });
  }

  // Entity Type change handler (synchronizes between MICS and MIFS)
  onEntityTypeChange(userId: string, entityType: 'Business' | 'Individual' | ''): void {
    this.updateBothForms(userId, (data) => {
      data.entityType = entityType;
      // Clear dynamic fields when entity type changes
      if (!entityType) {
        data.description = '';
        data.dob = '';
        data.recipientTin = '';
      }
    });
  }

  // Dynamic field handlers (synchronize between MICS and MIFS)
  onDescriptionChange(userId: string, description: string): void {
    this.updateBothForms(userId, (data) => {
      data.description = description;
    });
  }

  onDobChange(userId: string, dob: string): void {
    this.updateBothForms(userId, (data) => {
      data.dob = dob;
    });
  }

  onRecipientTinChange(userId: string, recipientTin: string): void {
    this.updateBothForms(userId, (data) => {
      data.recipientTin = recipientTin;
    });
  }

  // Static field handlers (synchronize between MICS and MIFS)
  onVendorNameChange(userId: string, vendorName: string): void {
    this.updateBothForms(userId, (data) => {
      data.vendorName = vendorName;
    });
  }

  onAddressLine1Change(userId: string, addressLine1: string): void {
    this.updateBothForms(userId, (data) => {
      data.addressLine1 = addressLine1;
    });
  }

  onAddressLine2Change(userId: string, addressLine2: string): void {
    this.updateBothForms(userId, (data) => {
      data.addressLine2 = addressLine2;
    });
  }

  onCityChange(userId: string, city: string): void {
    this.updateBothForms(userId, (data) => {
      data.city = city;
    });
  }

  onZipcodeChange(userId: string, zipcode: string): void {
    this.updateBothForms(userId, (data) => {
      data.zipcode = zipcode;
    });
  }

  onCountryChange(userId: string, country: string): void {
    this.updateBothForms(userId, (data) => {
      data.country = country;
    });
  }

  // Selection change handler
  onSelectionChange(userId: string, formType: 'MICS' | 'MIFS', selected: boolean): void {
    this.formsDataSignal.update(forms => {
      return forms.map(form => {
        if (form.userId === userId && form.formType === formType) {
          return { ...form, selected };
        }
        return form;
      });
    });
  }

  // TrackBy function for ngFor performance
  trackByFn(index: number, item: FormData): string {
    return `${item.userId}-${item.formType}`;
  }

  // Debug method to get current data state
  getDebugData(): any {
    return this.formsData().map(form => ({
      formType: form.formType,
      userId: form.userId,
      selected: form.selected,
      entityType: form.data.entityType,
      vendorName: form.data.vendorName,
      dynamicFields: {
        description: form.data.description,
        dob: form.data.dob,
        recipientTin: form.data.recipientTin
      }
    }));
  }
}
