import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Category, Transaction } from '../../models/budget.models';

@Component({
  selector: 'app-add-expense',
  standalone: false,
  template: `
    <div class="container" style="max-width: 650px;">
      <h3 class="fw-bold mb-3">Add New Expense</h3>
      <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>

      <div class="card border-0 shadow-sm p-4">
        <form (ngSubmit)="saveExpense()">
          <div class="mb-3">
            <label class="form-label fw-semibold">Expense Date</label>
            <input type="date" class="form-control" [(ngModel)]="expense.date" name="date" required>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold">Expense Category</label>
            <select class="form-select" [(ngModel)]="expense.category" name="category" required>
              <option *ngFor="let c of categories" [value]="c.name">{{ c.group }} — {{ c.name }}</option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold">Amount (₹)</label>
            <input type="number" min="1" class="form-control" [(ngModel)]="expense.amount" name="amount" required>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold">Description</label>
            <textarea class="form-control" rows="2" [(ngModel)]="expense.description" name="description" placeholder="e.g., Monthly grocery purchase"></textarea>
          </div>

          <div class="mb-4">
            <label class="form-label fw-semibold">Payment Mode</label>
            <select class="form-select" [(ngModel)]="expense.paymentMode" name="paymentMode" required>
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
            </select>
          </div>

          <button type="submit" class="btn btn-primary w-100 py-2 fw-bold" [disabled]="submitting || expense.amount <= 0">
            <span *ngIf="submitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ submitting ? 'Saving...' : 'Save Expense' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class AddExpenseComponent implements OnInit {
  categories: Category[] = [];
  submitting = false;
  successMsg = '';

  expense: Transaction = {
    date: new Date().toISOString().substring(0, 10),
    type: 'EXPENSE',
    category: 'GROCERY',
    amount: 0,
    description: '',
    paymentMode: 'Online'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getCategories().subscribe(cats => (this.categories = cats));
  }

  saveExpense(): void {
    if (this.submitting || this.expense.amount <= 0) return;
    this.submitting = true;
    this.successMsg = '';

    this.api.saveTransaction({ ...this.expense, clientRequestId: 'EXP-' + Date.now() }).subscribe({
      next: () => {
        this.submitting = false;
        this.successMsg = 'Expense saved successfully!';
        this.expense.amount = 0;
        this.expense.description = '';
      },
      error: err => { this.submitting = false; alert(err.message); }
    });
  }
}