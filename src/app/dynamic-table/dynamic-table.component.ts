import { CommonModule } from '@angular/common';
import { Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface TableRecord {
  id: number;
  userId: string;
  name: string;
  type: 'business' | 'merchant' | '';
  selected: boolean;
}

export interface DynamicField {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'tel';
  placeholder: string;
  required?: boolean;
}

export interface UserDynamicData {
  userId: string;
  businessData?: { [key: string]: any };
  merchantData?: { [key: string]: any };
}

@Component({
  selector: 'app-dynamic-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './dynamic-table.component.html',
  styleUrl: './dynamic-table.component.css'
})
export class DynamicTableComponent {
  showDataPreview = false;

  // Signals for state management
  private readonly _tableRecords = signal<TableRecord[]>([
    { id: 1, userId: 'USER001', name: 'John Doe - Record 1', type: '', selected: false },
    { id: 2, userId: 'USER001', name: 'John Doe - Record 2', type: '', selected: false },
    { id: 3, userId: 'USER002', name: 'Jane Smith - Record 1', type: '', selected: false },
    { id: 4, userId: 'USER002', name: 'Jane Smith - Record 2', type: '', selected: false },
    { id: 5, userId: 'USER003', name: 'Mike Johnson - Record 1', type: '', selected: false },
    { id: 6, userId: 'USER001', name: 'John Doe - Record 3', type: '', selected: false },
    { id: 7, userId: 'USER004', name: 'Sarah Wilson - Record 1', type: '', selected: false },
    { id: 8, userId: 'USER003', name: 'Mike Johnson - Record 2', type: '', selected: false },
  ]);

  private readonly _userDynamicData = signal<UserDynamicData[]>([]);

  // Dynamic field configurations
  private readonly businessFields: DynamicField[] = [
    { key: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Enter company name', required: true },
    { key: 'taxId', label: 'Tax ID', type: 'text', placeholder: 'Enter tax ID', required: true },
    { key: 'businessEmail', label: 'Business Email', type: 'email', placeholder: 'business@company.com' },
    { key: 'businessPhone', label: 'Business Phone', type: 'tel', placeholder: '+1 (555) 123-4567' },
    { key: 'website', label: 'Website', type: 'text', placeholder: 'https://www.company.com' },
    { key: 'employeeCount', label: 'Employee Count', type: 'number', placeholder: 'Number of employees' }
  ];

  private readonly merchantFields: DynamicField[] = [
    { key: 'storeName', label: 'Store Name', type: 'text', placeholder: 'Enter store name', required: true },
    { key: 'merchantId', label: 'Merchant ID', type: 'text', placeholder: 'Enter merchant ID', required: true },
    { key: 'storeAddress', label: 'Store Address', type: 'text', placeholder: 'Enter store address' },
    { key: 'contactPerson', label: 'Contact Person', type: 'text', placeholder: 'Enter contact person name' },
    { key: 'storePhone', label: 'Store Phone', type: 'tel', placeholder: '+1 (555) 123-4567' },
    { key: 'operatingHours', label: 'Operating Hours', type: 'text', placeholder: '9:00 AM - 9:00 PM' }
  ];

  // Readonly computed signals
  readonly tableRecords = this._tableRecords.asReadonly();
  readonly userDynamicData = this._userDynamicData.asReadonly();

  // Computed values
  readonly selectedRowsCount = computed(() => 
    this._tableRecords().filter(record => record.selected).length
  );

  readonly hasSelectedRows = computed(() => this.selectedRowsCount() > 0);

  constructor() {
    // Effect to sync dynamic data when records change
    effect(() => {
      const records = this._tableRecords();
      // Initialize dynamic data for new users
      const userIds = [...new Set(records.map(r => r.userId))];
      
      this._userDynamicData.update(currentData => {
        const existingUserIds = currentData.map(d => d.userId);
        const newUserIds = userIds.filter(id => !existingUserIds.includes(id));
        
        const newData = newUserIds.map(userId => ({
          userId,
          businessData: {},
          merchantData: {}
        }));
        
        return [...currentData, ...newData];
      });
    });
  }

  // Track function for performance
  trackByRecordId(index: number, record: TableRecord): number {
    return record.id;
  }

  // Toggle record selection
  toggleRecordSelection(recordId: number): void {
    this._tableRecords.update(records =>
      records.map(record =>
        record.id === recordId 
          ? { ...record, selected: !record.selected }
          : record
      )
    );
  }

  // Handle type change
  onTypeChange(record: TableRecord): void {
    // Ensure the record has the updated type
    this._tableRecords.update(records =>
      records.map(r => r.id === record.id ? { ...r, type: record.type } : r)
    );
  }

  // Get dynamic fields based on type
  getDynamicFieldsForType(type: string): DynamicField[] {
    return type === 'business' ? this.businessFields : 
           type === 'merchant' ? this.merchantFields : [];
  }

  // Generate unique field ID
  getFieldId(userId: string, type: string, fieldKey: string): string {
    return `${userId}_${type}_${fieldKey}`;
  }

  // Get dynamic value
  getDynamicValue(userId: string, type: 'business' | 'merchant', fieldKey: string): any {
    const userData = this._userDynamicData().find(d => d.userId === userId);
    if (!userData) return '';
    
    const typeData = type === 'business' ? userData.businessData : userData.merchantData;
    return typeData?.[fieldKey] || '';
  }

  // Update dynamic value (two-way binding)
  updateDynamicValue(userId: string, type: 'business' | 'merchant', fieldKey: string, value: any): void {
    this._userDynamicData.update(dataArray =>
      dataArray.map(userData => {
        if (userData.userId === userId) {
          const updatedData = { ...userData };
          if (type === 'business') {
            updatedData.businessData = { ...updatedData.businessData, [fieldKey]: value };
          } else {
            updatedData.merchantData = { ...updatedData.merchantData, [fieldKey]: value };
          }
          return updatedData;
        }
        return userData;
      })
    );
  }

  // Get related records (same user ID)
  getRelatedRecords(userId: string): TableRecord[] {
    return this._tableRecords().filter(record => record.userId === userId);
  }

  // Clear all selections
  clearAllSelections(): void {
    this._tableRecords.update(records =>
      records.map(record => ({ ...record, selected: false }))
    );
  }

  // Get unique selected user IDs
  getUniqueSelectedUserIds(): string[] {
    const selectedRecords = this._tableRecords().filter(r => r.selected);
    return [...new Set(selectedRecords.map(r => r.userId))];
  }

  // Get selected records by type
  getSelectedByType(type: 'business' | 'merchant'): TableRecord[] {
    return this._tableRecords().filter(r => r.selected && r.type === type);
  }

  // Duplicate record
  duplicateRecord(record: TableRecord): void {
    const maxId = Math.max(...this._tableRecords().map(r => r.id));
    const newRecord: TableRecord = {
      id: maxId + 1,
      userId: record.userId,
      name: `${record.name} - Copy`,
      type: '',
      selected: false
    };

    this._tableRecords.update(records => [...records, newRecord]);
  }

  // Save changes
  saveChanges(): void {
    const selectedRecords = this._tableRecords().filter(r => r.selected);
    const relevantDynamicData = this._userDynamicData().filter(d => 
      selectedRecords.some(r => r.userId === d.userId)
    );

    console.log('Saving changes...', {
      selectedRecords,
      dynamicData: relevantDynamicData
    });

    alert(`Saved ${selectedRecords.length} records with dynamic data!`);
  }

  // Get data preview for debugging
  getDynamicDataPreview(): string {
    const selectedUserIds = this.getUniqueSelectedUserIds();
    const relevantData = this._userDynamicData().filter(d => 
      selectedUserIds.includes(d.userId)
    );
    return JSON.stringify(relevantData, null, 2);
  }
}
