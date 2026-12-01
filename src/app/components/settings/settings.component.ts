import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Category } from '../../models/budget.models';

@Component({
  selector: 'app-settings',
  standalone: false,
  template: `
    <div class="container" style="max-width: 750px;">
      <h3 class="fw-bold mb-4">Settings & Category Master</h3>

      <div class="card border-0 shadow-sm p-4 mb-4">
        <h5 class="fw-bold">Monthly Report Email</h5>
        <div class="input-group mt-2">
          <input type="email" class="form-control" [(ngModel)]="email" placeholder="your-email@gmail.com">
          <button class="btn btn-primary" (click)="saveEmail()">Save Email</button>
        </div>
      </div>

      <div class="card border-0 shadow-sm p-4">
        <h5 class="fw-bold mb-3">Add or Rename Expense Category</h5>
        <div class="row g-2 mb-3">
          <div class="col-md-5">
            <select class="form-select" [(ngModel)]="newCat.group">
              <option value="Loan payments">A. Loan payments</option>
              <option value="Savings and investments">B. Savings and investments</option>
              <option value="Household expenses">C. Household expenses</option>
              <option value="Personal and family expenses">D. Personal and family expenses</option>
              <option value="Credit card payments">E. Credit card payments</option>
            </select>
          </div>
          <div class="col-md-5">
            <input type="text" class="form-control" [(ngModel)]="newCat.name" placeholder="Category Name">
          </div>
          <div class="col-md-2">
            <button class="btn btn-success w-100" (click)="saveCategory()">
              {{ newCat.categoryId ? 'Update' : 'Add' }}
            </button>
          </div>
        </div>

        <ul class="list-group">
          <li *ngFor="let c of categories" class="list-group-item d-flex justify-content-between align-items-center">
            <span><strong>{{ c.name }}</strong> <small class="text-muted">({{ c.group }})</small></span>
            <button class="btn btn-sm btn-outline-secondary" (click)="editCategory(c)">Edit</button>
          </li>
        </ul>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  email = '';
  categories: Category[] = [];
  newCat: Category = { group: 'Household expenses', name: '' };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getSettings().subscribe(s => (this.email = s?.notification_email || ''));
    this.loadCategories();
  }

  loadCategories(): void {
    this.api.getCategories().subscribe(c => (this.categories = c ?? []));
  }

  saveEmail(): void {
    this.api.saveSettings(this.email).subscribe(() => alert('Notification email updated!'));
  }

  editCategory(cat: Category): void {
    this.newCat = { ...cat };
  }

  saveCategory(): void {
    if (!this.newCat.name?.trim()) return;
    this.api.saveCategory(this.newCat).subscribe(() => {
      this.newCat = { group: 'Household expenses', name: '' };
      this.loadCategories();
    });
  }
}