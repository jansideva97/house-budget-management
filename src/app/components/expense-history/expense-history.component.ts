import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Category, Transaction } from '../../models/budget.models';

@Component({
  selector: 'app-expense-history',
  standalone: false,
  template: `
    <div class="container-fluid">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3 class="fw-bold">Transaction History</h3>
        <input type="month" class="form-control w-auto" [(ngModel)]="monthYear" (change)="load()">
      </div>

      <div *ngIf="editingTx" class="card border-primary shadow-sm p-3 mb-4">
        <h6 class="fw-bold text-primary">Edit Transaction ({{ editingTx.transactionId }})</h6>
        <div class="row g-2 align-items-end">
          <div class="col-md-2">
            <label class="form-label small">Date</label>
            <input type="date" class="form-control form-control-sm" [(ngModel)]="editingTx.date">
          </div>
          <div class="col-md-3">
            <label class="form-label small">Category</label>
            <select class="form-select form-select-sm" [(ngModel)]="editingTx.category">
              <option *ngFor="let c of categories" [value]="c.name">{{ c.name }}</option>
              <option value="Salary 1">Salary 1</option>
              <option value="Salary 2">Salary 2</option>
              <option value="Other Received">Other Received</option>
              <option value="Cash Allocation">Cash Allocation</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label small">Mode</label>
            <select class="form-select form-select-sm" [(ngModel)]="editingTx.paymentMode">
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label small">Amount (₹)</label>
            <input type="number" class="form-control form-control-sm" [(ngModel)]="editingTx.amount">
          </div>
          <div class="col-md-3 d-flex gap-1">
            <button class="btn btn-sm btn-primary w-100" (click)="saveEdit()">Update</button>
            <button class="btn btn-sm btn-secondary w-100" (click)="editingTx = undefined">Cancel</button>
          </div>
        </div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr><th>Date</th><th>Type</th><th>Category</th><th>Mode</th><th>Description</th><th class="text-end">Amount</th><th class="text-end">Actions</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of transactions">
                <td>{{ t.date }}</td>
                <td><span class="badge bg-secondary">{{ t.type }}</span></td>
                <td class="fw-semibold">{{ t.category }}</td>
                <td>{{ t.paymentMode }}</td>
                <td>{{ t.description }}</td>
                <td class="text-end fw-bold">₹{{ t.amount | number }}</td>
                <td class="text-end text-nowrap">
                  <button class="btn btn-sm btn-outline-primary me-1" (click)="startEdit(t)"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-sm btn-outline-danger" (click)="remove(t.transactionId!)"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ExpenseHistoryComponent implements OnInit {
  monthYear = new Date().toISOString().substring(0, 7);
  transactions: Transaction[] = [];
  categories: Category[] = [];
  editingTx?: Transaction;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
    this.api.getCategories().subscribe(c => (this.categories = c));
  }

  load(): void {
    this.api.getDashboard(this.monthYear).subscribe(res => (this.transactions = res.transactions));
  }

  startEdit(tx: Transaction): void {
    this.editingTx = { ...tx };
  }

  saveEdit(): void {
    if (!this.editingTx) return;
    this.api.updateTransaction(this.editingTx).subscribe({
      next: () => {
        this.editingTx = undefined;
        this.load();
      },
      error: err => alert(err.message)
    });
  }

  remove(id: string): void {
    if (!confirm('Delete this transaction?')) return;
    this.api.deleteTransaction(id).subscribe({ next: () => this.load(), error: err => alert(err.message) });
  }
}