import { Component } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Transaction } from '../../models/budget.models';

@Component({
  selector: 'app-cash-in-hand',
  standalone: false,
  template: `
    <div class="container" style="max-width: 650px;">
      <h3 class="fw-bold mb-3">Cash in Hand Allocation</h3>
      <p class="text-muted">Allocate cash withdrawn from your bank without double-counting it as an expense.</p>
      <div *ngIf="msg" class="alert alert-success">{{ msg }}</div>
      <div class="card border-0 shadow-sm p-4">
        <form (ngSubmit)="save()">
          <div class="mb-3">
            <label class="form-label fw-semibold">Date</label>
            <input type="date" class="form-control" [(ngModel)]="tx.date" name="date" required>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Action</label>
            <select class="form-select" [(ngModel)]="tx.type" name="type">
              <option value="CASH_ALLOCATION">Withdraw / Allocate Cash to Hand</option>
              <option value="CASH_RETURN">Return Unused Cash to Bank</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Amount (₹)</label>
            <input type="number" min="1" class="form-control" [(ngModel)]="tx.amount" name="amount" required>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Notes</label>
            <input type="text" class="form-control" [(ngModel)]="tx.description" name="description" placeholder="ATM Withdrawal">
          </div>
          <button type="submit" class="btn btn-warning w-100 fw-bold" [disabled]="saving || tx.amount <= 0">
            {{ saving ? 'Updating...' : 'Update Cash Balance' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class CashInHandComponent {
  saving = false;
  msg = '';
  tx: Transaction = {
    date: new Date().toISOString().substring(0, 10),
    type: 'CASH_ALLOCATION',
    category: 'Cash Allocation',
    amount: 0,
    description: '',
    paymentMode: 'Cash'
  };

  constructor(private api: ApiService) {}

  save(): void {
    if (this.saving || this.tx.amount <= 0) return;
    this.saving = true;
    this.api.saveTransaction({ ...this.tx, clientRequestId: 'CSH-' + Date.now() }).subscribe({
      next: () => {
        this.saving = false;
        this.msg = 'Cash balance updated!';
        this.tx.amount = 0;
        this.tx.description = '';
      },
      error: err => { this.saving = false; alert(err.message); }
    });
  }
}