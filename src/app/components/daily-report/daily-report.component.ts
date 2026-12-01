import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ExcelService } from '../../services/excel.service';
import { Transaction } from '../../models/budget.models';

@Component({
  selector: 'app-daily-report',
  standalone: false,
  template: `
    <div class="container-fluid">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h3 class="fw-bold mb-0">Daily Expense & Income Report</h3>
        <div class="d-flex flex-wrap gap-2">
          <input type="date" class="form-control w-auto" [(ngModel)]="selectedDate" (change)="load()">
          <button class="btn btn-success" (click)="downloadExcel()" [disabled]="!transactions.length">
            <i class="bi bi-file-earmark-excel me-1"></i>Download Excel
          </button>
          <button class="btn btn-danger" (click)="downloadPdf()" [disabled]="!transactions.length">
            <i class="bi bi-file-earmark-pdf me-1"></i>Download PDF
          </button>
          <button class="btn btn-primary" (click)="emailReport()" [disabled]="!transactions.length || sendingEmail">
            <i class="bi bi-envelope me-1"></i>{{ sendingEmail ? 'Sending...' : 'Email Report' }}
          </button>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3"><div class="card p-3 border-0 shadow-sm"><small>Daily Received</small><h5 class="text-success fw-bold">₹{{ dailyIncome | number }}</h5></div></div>
        <div class="col-6 col-md-3"><div class="card p-3 border-0 shadow-sm"><small>Daily Expenses</small><h5 class="text-danger fw-bold">₹{{ dailyExpense | number }}</h5></div></div>
        <div class="col-6 col-md-3"><div class="card p-3 border-0 shadow-sm"><small>Cash Expenses</small><h5 class="fw-bold">₹{{ cashExpense | number }}</h5></div></div>
        <div class="col-6 col-md-3"><div class="card p-3 border-0 shadow-sm"><small>Online/Bank Expenses</small><h5 class="fw-bold">₹{{ onlineExpense | number }}</h5></div></div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="table-responsive">
          <table class="table mb-0">
            <thead class="table-light"><tr><th>Type</th><th>Category</th><th>Mode</th><th>Description</th><th class="text-end">Amount</th></tr></thead>
            <tbody>
              <tr *ngFor="let t of transactions">
                <td>{{ t.type }}</td><td>{{ t.category }}</td><td>{{ t.paymentMode }}</td><td>{{ t.description }}</td>
                <td class="text-end fw-bold">₹{{ t.amount | number }}</td>
              </tr>
              <tr *ngIf="!transactions.length">
                <td colspan="5" class="text-center text-muted py-4">No transactions recorded on {{ selectedDate }}.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DailyReportComponent implements OnInit {
  selectedDate = new Date().toISOString().substring(0, 10);
  transactions: Transaction[] = [];
  dailyIncome = 0;
  dailyExpense = 0;
  cashExpense = 0;
  onlineExpense = 0;
  sendingEmail = false;

  constructor(private api: ApiService, private excel: ExcelService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getTransactionsByDate(this.selectedDate).subscribe({
      next: list => {
        this.transactions = list || [];
        this.dailyIncome = this.transactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
        const exps = this.transactions.filter(t => t.type === 'EXPENSE');
        this.dailyExpense = exps.reduce((s, t) => s + t.amount, 0);
        this.cashExpense = exps.filter(t => t.paymentMode === 'Cash').reduce((s, t) => s + t.amount, 0);
        this.onlineExpense = this.dailyExpense - this.cashExpense;
      },
      error: () => {
        this.transactions = [];
      }
    });
  }

  downloadExcel(): void {
    this.excel.exportDailyExcel(this.selectedDate, this.transactions);
  }

  downloadPdf(): void {
    this.excel.exportDailyPdf(this.selectedDate, this.transactions);
  }

  emailReport(): void {
    if (!this.transactions.length) return;
    this.sendingEmail = true;
    const excelData = this.excel.getDailyExcelBase64(this.selectedDate, this.transactions);
    const pdfData = this.excel.getDailyPdfBase64(this.selectedDate, this.transactions);

    this.api.sendMonthlyEmail({
      reportType: 'DAILY',
      reportTitle: 'Daily Household Budget Report',
      monthYear: this.selectedDate.substring(0, 7),
      monthLabel: this.selectedDate,
      fileName: excelData.fileName,
      excelBase64: excelData.base64,
      pdfFileName: pdfData.fileName,
      pdfBase64: pdfData.base64,
      summary: {
        totalReceived: this.dailyIncome,
        cashExpenses: this.cashExpense,
        bankExpenses: this.onlineExpense,
        totalExpenses: this.dailyExpense,
        remainingBalance: this.dailyIncome - this.dailyExpense
      }
    }).subscribe({
      next: res => {
        this.sendingEmail = false;
        alert('Daily PDF & Excel report emailed to ' + res.recipient);
      },
      error: err => {
        this.sendingEmail = false;
        alert('Email failed: ' + err.message);
      }
    });
  }
}