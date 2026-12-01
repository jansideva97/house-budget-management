import { Component } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Transaction } from '../../models/budget.models';

@Component({
  selector: 'app-income',
  standalone: false,
  template: `
    <div class="container" style="max-width: 650px;">
      <h3 class="fw-bold mb-3">Record Income</h3>
      <div *ngIf="msg" class="alert alert-success">{{ msg }}</div>
      <div class="card border-0 shadow-sm p-4">
        <form (ngSubmit)="save()">
          <div class="mb-3">
            <label class="form-label fw-semibold">Date</label>
            <input type="date" class="form-control" [(ngModel)]="tx.date" name="date" required>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Income Category</label>
            <select class="form-select" [(ngModel)]="tx.category" name="category" required>
              <option value="Salary 1">Salary 1</option>
              <option value="Salary 2">Salary 2</option>
              <option value="Other Received">Other Received</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Amount (₹)</label>
            <input type="number" min="1" class="form-control" [(ngModel)]="tx.amount" name="amount" required>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Description (Optional)</label>
            <input type="text" class="form-control" [(ngModel)]="tx.description" name="description">
          </div>
          <button type="submit" class="btn btn-success w-100 fw-bold" [disabled]="saving || tx.amount <= 0">
            {{ saving ? 'Saving...' : 'Save Income' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class IncomeComponent {
  saving = false;
  msg = '';
  tx: Transaction = {
    date: new Date().toISOString().substring(0, 10),
    type: 'INCOME',
    category: 'Salary 1',
    amount: 0,
    description: '',
    paymentMode: 'Bank Transfer'
  };

  constructor(private api: ApiService) {}

  save(): void {
    if (this.saving || this.tx.amount <= 0) return;
    this.saving = true;
    this.api.saveTransaction({ ...this.tx, clientRequestId: 'INC-' + Date.now() }).subscribe({
      next: () => {
        this.saving = false;
        this.msg = 'Income recorded successfully!';
        this.tx.amount = 0;
        this.tx.description = '';
      },
      error: err => { this.saving = false; alert(err.message); }
    });
  }
}