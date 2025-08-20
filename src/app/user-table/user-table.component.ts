import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
export interface TableRow {
  id: number;
  userId: number; // Same userId for all rows (same person)
  name: string;
  selected: boolean;
  additionalData?: string; // Row-specific data that doesn't sync
  recordType?: string; // Row-specific record type info
}

export interface UserSharedData {
  selectedType: 'business' | 'merchant' | null;
  dynamicFieldValue: string;
}
@Component({
  selector: 'app-user-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-table.component.html',
  styleUrl: './user-table.component.css'
})
export class UserTableComponent {
  // Single user ID for all records (same person)
  readonly userId = 12345;
  showSummary = false;

  // Signals for reactive state management
  private readonly _tableRows = signal<TableRow[]>([
    { 
      id: 1, 
      userId: 12345, 
      name: 'John Doe - Profile', 
      selected: false, 
      recordType: 'Primary Profile'
    },
    { 
      id: 2, 
      userId: 12345, 
      name: 'John Doe - Account', 
      selected: false, 
      recordType: 'Account Settings'
    },
    { 
      id: 3, 
      userId: 12345, 
      name: 'John Doe - Preferences', 
      selected: false, 
      recordType: 'User Preferences'
    }
  ]);

  // Shared data across all rows (synchronized)
  private readonly _sharedData = signal<UserSharedData>({
    selectedType: null,
    dynamicFieldValue: ''
  });

  // Read-only computed signals
  readonly tableRows = this._tableRows.asReadonly();
  readonly sharedData = this._sharedData.asReadonly();

  readonly selectedRows = computed(() => 
    this._tableRows().filter(row => row.selected)
  );

  readonly isAllSelected = computed(() => 
    this._tableRows().length > 0 && this._tableRows().every(row => row.selected)
  );

  readonly isIndeterminate = computed(() => {
    const selected = this.selectedRows().length;
    const total = this._tableRows().length;
    return selected > 0 && selected < total;
  });

  readonly showDynamicColumn = computed(() => 
    this._sharedData().selectedType !== null
  );

  // Track function for ngFor optimization
  trackByFn(index: number, item: TableRow): number {
    return item.id;
  }

  // Toggle individual row selection
  toggleRowSelection(id: number): void {
    this._tableRows.update(rows => 
      rows.map(row => 
        row.id === id ? { ...row, selected: !row.selected } : row
      )
    );
  }

  // Toggle all rows selection
  toggleAllSelection(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this._tableRows.update(rows => 
      rows.map(row => ({ ...row, selected: checked }))
    );
  }

  // Clear all selections
  clearAllSelections(): void {
    this._tableRows.update(rows => 
      rows.map(row => ({ ...row, selected: false }))
    );
  }

  // Update shared type (synchronized across all rows)
  updateSharedType(newType: 'business' | 'merchant' | ''): void {
    this._sharedData.update(data => ({
      ...data,
      selectedType: newType === '' ? null : newType,
      // Reset dynamic field when type changes
      dynamicFieldValue: newType === '' ? '' : data.dynamicFieldValue
    }));
  }

  // Update dynamic field value (synchronized across all rows)
  updateDynamicField(newValue: string): void {
    this._sharedData.update(data => ({
      ...data,
      dynamicFieldValue: newValue
    }));
  }

  // Get dynamic column title based on selected type
  getDynamicColumnTitle(): string {
    const type = this._sharedData().selectedType;
    switch (type) {
      case 'business':
        return 'Business License';
      case 'merchant':
        return 'Merchant ID';
      default:
        return 'Additional Info';
    }
  }

  // Get dynamic field placeholder based on selected type
  getDynamicFieldPlaceholder(): string {
    const type = this._sharedData().selectedType;
    switch (type) {
      case 'business':
        return 'Enter business license number';
      case 'merchant':
        return 'Enter merchant ID';
      default:
        return 'Enter additional information';
    }
  }

  // Add new record for the same user
  addNewRecord(): void {
    const newId = Math.max(...this._tableRows().map(r => r.id)) + 1;
    const recordCount = this._tableRows().length + 1;
    
    const newRecord: TableRow = {
      id: newId,
      userId: this.userId,
      name: `John Doe - Record ${recordCount}`,
      selected: false,
      recordType: `Record ${recordCount} Details`
    };

    this._tableRows.update(rows => [...rows, newRecord]);
  }

  // Delete a record
  deleteRecord(id: number): void {
    this._tableRows.update(rows => rows.filter(row => row.id !== id));
  }

  // Get debug information
  getDebugInfo(): string {
    return JSON.stringify({
      userId: this.userId,
      totalRecords: this._tableRows().length,
      selectedRecords: this.selectedRows().length,
      sharedData: this._sharedData(),
      showDynamicColumn: this.showDynamicColumn()
    }, null, 2);
  }
}
