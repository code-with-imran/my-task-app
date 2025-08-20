import { CommonModule } from '@angular/common';
import { Component, computed, effect, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface TableRecord {
  id: string;
  userId: string;
  name: string;
  type: 'Business' | 'Merchant' | '';
  selected: boolean;
  extraInfo?: string;
}

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.css'
})
export class ProductTableComponent implements OnInit {
  // Signals for state
  records = signal<TableRecord[]>([]);
  dynamicFieldValues = signal<{ [userId: string]: string }>({});
  selectedRecords = signal<TableRecord[]>([]);
  selectedRecordsJson = signal<string>('');

  ngOnInit() {
    this.loadInitialData();
  }

  loadInitialData() {
    const initialRecords: TableRecord[] = [
      {
        id: '1',
        userId: 'user123',
        name: 'John Doe - Profile 1',
        type: '',
        selected: false,
        extraInfo: 'Primary profile'
      },
      {
        id: '2',
        userId: 'user123',
        name: 'John Doe - Profile 2',
        type: '',
        selected: false,
        extraInfo: 'Secondary profile'
      },
      {
        id: '3',
        userId: 'user123',
        name: 'John Doe - Profile 3',
        type: '',
        selected: true,
        extraInfo: 'Business profile'
      }
    ];
    this.records.set(initialRecords);

    // Initialize dynamic field values for each user
    const userIds = [...new Set(initialRecords.map(r => r.userId))];
    const dynamicFields: { [userId: string]: string } = {};
    userIds.forEach(userId => {
      dynamicFields[userId] = '';
    });
    this.dynamicFieldValues.set(dynamicFields);
  }

  trackByRecordId(index: number, record: TableRecord): string {
    return record.id;
  }

  onTypeChange(record: TableRecord) {
    // No-op: handled by template and signals
    console.log(`Type changed for record ${record.id}: ${record.type}`);
  }

  getDynamicFieldValue(userId: string): string {
    return this.dynamicFieldValues()[userId] || '';
  }

  updateDynamicField(userId: string, event: Event) {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    const updated = { ...this.dynamicFieldValues() };
    updated[userId] = value;
    this.dynamicFieldValues.set(updated);
    console.log(`Dynamic field updated for user ${userId}: ${value}`);
  }

  addNewRecord() {
    const currentRecords = this.records();
    const newId = (currentRecords.length + 1).toString();
    const newRecord: TableRecord = {
      id: newId,
      userId: 'user123',
      name: `John Doe - Profile ${newId}`,
      type: '',
      selected: false,
      extraInfo: ''
    };
    this.records.set([...currentRecords, newRecord]);
  }

  getSelectedRecords() {
    const selected = this.records().filter(record => record.selected);
    this.selectedRecords.set(selected);
    this.selectedRecordsJson.set(JSON.stringify(selected, null, 2));
  }

  clearDynamicFields() {
    const cleared = { ...this.dynamicFieldValues() };
    Object.keys(cleared).forEach(userId => {
      cleared[userId] = '';
    });
    this.dynamicFieldValues.set(cleared);
  }
}