import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet } from '@angular/router';
import { DynamicTableComponent } from "./dynamic-table/dynamic-table.component";
import { UserTableComponent } from "./user-table/user-table.component";
import { ProductTableComponent } from "./product-table/product-table.component";
import { VendorTableComponent } from "./vendor-table/vendor-table.component";
import { VendorTableCase2Component } from "./vendor-table-case2/vendor-table-case2.component";

export interface TableRow {
  id: number;
  name: string;
  category: string;
  price: number;
  selected: boolean;
}

export interface DropdownOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule, DynamicTableComponent, UserTableComponent, ProductTableComponent, VendorTableComponent, VendorTableCase2Component],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  // Signals for reactive state management
  private readonly _tableData = signal<TableRow[]>([
    { id: 1, name: 'Laptop Pro', category: 'electronics', price: 1299.99, selected: false },
    { id: 2, name: 'Wireless Mouse', category: 'electronics', price: 29.99, selected: false },
    { id: 3, name: 'Office Chair', category: 'furniture', price: 0, selected: false },
    { id: 4, name: 'Desk Lamp', category: 'furniture', price: 45.50, selected: false },
    { id: 5, name: 'Notebook Set', category: 'stationery', price: 12.99, selected: false },
    { id: 6, name: 'Pen Set', category: 'stationery', price: 0, selected: false },
    { id: 7, name: 'Monitor 4K', category: 'electronics', price: 399.99, selected: false },
    { id: 8, name: 'Standing Desk', category: 'furniture', price: 299.00, selected: false },
    { id: 9, name: 'Keyboard Mechanical', category: 'electronics', price: 89.99, selected: false },
    { id: 10, name: 'Planner 2024', category: 'stationery', price: 0, selected: false }
  ]);

  private readonly _errorMessage = signal<string>('');
  private readonly _successMessage = signal<string>('');

  // Category options for dropdown
  readonly categoryOptions: DropdownOption[] = [
    { value: 'electronics', label: 'Electronics' },
    { value: 'furniture', label: 'Furniture' },
    { value: 'stationery', label: 'Stationery' },
    { value: 'accessories', label: 'Accessories' }
  ];

  // Computed signals for derived state
  readonly tableData = this._tableData.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly successMessage = this._successMessage.asReadonly();

  readonly selectedRows = computed(() => 
    this._tableData().filter(row => row.selected)
  );

  readonly totalSelectedValue = computed(() => 
    this.selectedRows().reduce((sum, row) => sum + row.price, 0)
  );

  readonly isAllSelected = computed(() => 
    this._tableData().length > 0 && this._tableData().every(row => row.selected)
  );

  readonly isIndeterminate = computed(() => {
    const selected = this.selectedRows().length;
    return selected > 0 && selected < this._tableData().length;
  });

  constructor(private router: Router) {}

  // Track function for ngFor optimization
  trackByFn(index: number, item: TableRow): number {
    return item.id;
  }

  // Toggle individual row selection
  toggleRowSelection(id: number): void {
    this.clearMessages();
    this._tableData.update(data => 
      data.map(row => 
        row.id === id ? { ...row, selected: !row.selected } : row
      )
    );
  }

  // Toggle all rows selection
  toggleAllSelection(event: Event): void {
    this.clearMessages();
    const checked = (event.target as HTMLInputElement).checked;
    this._tableData.update(data => 
      data.map(row => ({ ...row, selected: checked }))
    );
  }

  // Clear all selections
  clearSelection(): void {
    this.clearMessages();
    this._tableData.update(data => 
      data.map(row => ({ ...row, selected: false }))
    );
  }

  // Handle create button click with validation
  handleCreate(): void {
    this.clearMessages();
    
    const selected = this.selectedRows();
    
    if (selected.length === 0) {
      this._errorMessage.set('Please select at least one item.');
      return;
    }

    // Check for zero or negative prices
    const invalidPriceItems = selected.filter(item => item.price <= 0);
    
    if (invalidPriceItems.length > 0) {
      const itemNames = invalidPriceItems.map(item => item.name).join(', ');
      this._errorMessage.set(
        `Cannot proceed: The following items have invalid prices (must be greater than 0): ${itemNames}`
      );
      return;
    }

    // Success case - simulate navigation to next screen
    this._successMessage.set(
      `Successfully created order with ${selected.length} items (Total: $${this.totalSelectedValue().toFixed(2)}). Redirecting to order form...`
    );

    // Simulate navigation after delay
    setTimeout(() => {
      // In a real app, you would navigate to the next route
      // this.router.navigate(['/order-form'], { state: { selectedItems: selected } });
      console.log('Navigating to order form with selected items:', selected);
    }, 2000);
  }

  // Clear all messages
  private clearMessages(): void {
    this._errorMessage.set('');
    this._successMessage.set('');
  }
}
