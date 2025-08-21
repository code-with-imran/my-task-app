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

// Interface for shared dynamic fields
interface SharedDynamicFields {
  userId: string;
  description: string;
  dob: string;
  recipientTin: string;
}

@Component({
  selector: 'app-vendor-table-case2',
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-table-case2.component.html',
  styleUrl: './vendor-table-case2.component.css'
})
export class VendorTableCase2Component {
  // Signal for storing all form data (dropdowns are independent)
  private formsDataSignal = signal<FormData[]>([
    // User 1 - MICS and MIFS forms
    {
      formType: 'MICS',
      userId: 'user001',
      selected: false,
      data: {
        userId: 'user001',
        vendorName: 'ABC Corporation',
        entityType: '', // Independent dropdown
        description: '', // Shared (managed separately)
        dob: '', // Shared (managed separately)
        recipientTin: '', // Shared (managed separately)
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
        entityType: '', // Independent dropdown
        description: '', // Shared (managed separately)
        dob: '', // Shared (managed separately)
        recipientTin: '', // Shared (managed separately)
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
        entityType: '', // Independent dropdown
        description: '', // Shared (managed separately)
        dob: '', // Shared (managed separately)
        recipientTin: '', // Shared (managed separately)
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
        entityType: '', // Independent dropdown
        description: '', // Shared (managed separately)
        dob: '', // Shared (managed separately)
        recipientTin: '', // Shared (managed separately)
        addressLine1: '456 Oak Avenue',
        addressLine2: '',
        city: 'Los Angeles',
        zipcode: '90210',
        country: 'USA'
      }
    }
  ]);

  // Separate signal for shared dynamic fields
  private sharedDynamicFieldsSignal = signal<SharedDynamicFields[]>([
    {
      userId: 'user001',
      description: '',
      dob: '',
      recipientTin: ''
    },
    {
      userId: 'user002',
      description: '',
      dob: '',
      recipientTin: ''
    }
  ]);

  // Computed signals for reactive access
  formsData = computed(() => this.formsDataSignal());
  sharedDynamicFields = computed(() => this.sharedDynamicFieldsSignal());

  constructor() {
    // Effect to log changes (optional, for debugging)
    effect(() => {
      console.log('Forms data updated:', this.formsData());
      console.log('Shared dynamic fields updated:', this.sharedDynamicFields());
    });
  }

  // Helper method to update both MICS and MIFS forms for static fields only
  private updateBothFormsStaticFields(userId: string, updateFn: (data: VendorData) => void): void {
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

  // Helper method to update single form (for independent dropdowns)
  private updateSingleForm(userId: string, formType: 'MICS' | 'MIFS', updateFn: (data: VendorData) => void): void {
    this.formsDataSignal.update(forms => {
      return forms.map(form => {
        if (form.userId === userId && form.formType === formType) {
          const updatedData = { ...form.data };
          updateFn(updatedData);
          return { ...form, data: updatedData };
        }
        return form;
      });
    });
  }

  // Entity Type change handler (INDEPENDENT - only updates the specific form)
  onEntityTypeChange(userId: string, formType: 'MICS' | 'MIFS', entityType: 'Business' | 'Individual' | ''): void {
    this.updateSingleForm(userId, formType, (data) => {
      data.entityType = entityType;
    });
  }

  // Check if dropdowns are different between MICS and MIFS
  isDropdownDifferent(userId: string): boolean {
    const forms = this.formsData().filter(form => form.userId === userId);
    if (forms.length === 2) {
      const micsForm = forms.find(form => form.formType === 'MICS');
      const mifsForm = forms.find(form => form.formType === 'MIFS');
      return micsForm?.data.entityType !== mifsForm?.data.entityType;
    }
    return false;
  }

  // Shared dynamic field handlers
  onSharedDescriptionChange(userId: string, description: string): void {
    this.sharedDynamicFieldsSignal.update(fields => {
      return fields.map(field => {
        if (field.userId === userId) {
          return { ...field, description };
        }
        return field;
      });
    });
  }

  onSharedDobChange(userId: string, dob: string): void {
    this.sharedDynamicFieldsSignal.update(fields => {
      return fields.map(field => {
        if (field.userId === userId) {
          return { ...field, dob };
        }
        return field;
      });
    });
  }

  onSharedRecipientTinChange(userId: string, recipientTin: string): void {
    this.sharedDynamicFieldsSignal.update(fields => {
      return fields.map(field => {
        if (field.userId === userId) {
          return { ...field, recipientTin };
        }
        return field;
      });
    });
  }

  // Get shared dynamic field value
  getSharedDynamicField(userId: string, fieldName: 'description' | 'dob' | 'recipientTin'): string {
    const sharedFields = this.sharedDynamicFields().find(field => field.userId === userId);
    return sharedFields?.[fieldName] || '';
  }

  // Static field handlers (synchronized between MICS and MIFS)
  onVendorNameChange(userId: string, vendorName: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
      data.vendorName = vendorName;
    });
  }

  onAddressLine1Change(userId: string, addressLine1: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
      data.addressLine1 = addressLine1;
    });
  }

  onAddressLine2Change(userId: string, addressLine2: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
      data.addressLine2 = addressLine2;
    });
  }

  onCityChange(userId: string, city: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
      data.city = city;
    });
  }

  onZipcodeChange(userId: string, zipcode: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
      data.zipcode = zipcode;
    });
  }

  onCountryChange(userId: string, country: string): void {
    this.updateBothFormsStaticFields(userId, (data) => {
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

  // Debug methods
  getDebugFormsData(): any {
    return this.formsData().map(form => ({
      formType: form.formType,
      userId: form.userId,
      selected: form.selected,
      entityType: form.data.entityType,
      vendorName: form.data.vendorName,
      staticFields: {
        addressLine1: form.data.addressLine1,
        city: form.data.city,
        country: form.data.country
      }
    }));
  }

  getDebugSharedFields(): any {
    return this.sharedDynamicFields();
  }
}