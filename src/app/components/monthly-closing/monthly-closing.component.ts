import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ExcelService } from '../../services/excel.service';
import { DashboardSummary } from '../../models/budget.models';

@Component({
  selector: 'app-monthly-closing',
  standalone: false,
  template: `
    <div class="container" style="max-width: 750px;">
      <h3 class="fw-bold mb-3">Monthly Closing Workflow</h3>
      <div class="mb-3">
        <label class="form-label fw-semibold">Select Month to Close</label>
        <input type="month" class="form-control w-auto" [(ngModel)]="monthYear" (change)="load()">
      </div>

      <div *ngIf="summary" class="card border-0 shadow-sm p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="mb-0">Final Summary: {{ monthYear }}</h5>
          <span class="badge" [ngClass]="summary.isClosed ? 'bg-danger' : 'bg-success'">
            {{ summary.isClosed ? 'CLOSED' : 'OPEN' }}
          </span>
        </div>

        <ul class="list-group mb-4">
          <li class="list-group-item d-flex justify-content-between"><span>Total Received</span><strong>₹{{ summary.totalReceived | number }}</strong></li>
          <li class="list-group-item d-flex justify-content-between"><span>Total Expenses</span><strong>₹{{ summary.totalExpenses | number }}</strong></li>
          <li class="list-group-item d-flex justify-content-between"><span>Cash in Hand Balance</span><strong>₹{{ summary.cashBalance | number }}</strong></li>
          <li class="list-group-item d-flex justify-content-between"><span>Remaining Balance</span><strong>₹{{ summary.remainingBalance | number }}</strong></li>
        </ul>

        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-outline-success" (click)="step1Download()">
            <i class="bi bi-file-earmark-excel me-1"></i>1. Download Excel
          </button>
          <button class="btn btn-outline-danger" (click)="step1DownloadPdf()">
            <i class="bi bi-file-earmark-pdf me-1"></i>1b. Download PDF
          </button>
          <button class="btn btn-outline-primary" (click)="step2Email()" [disabled]="busy">
            <i class="bi bi-envelope me-1"></i>2. Email Report
          </button>
          <button class="btn btn-danger fw-bold" (click)="step3ConfirmClose()" [disabled]="summary.isClosed || busy">
            <i class="bi bi-lock me-1"></i>3. Confirm & Lock Month
          </button>
        </div>
        <div *ngIf="statusMsg" class="alert alert-info mt-3 mb-0">{{ statusMsg }}</div>
      </div>
    </div>
  `
})
export class MonthlyClosingComponent implements OnInit {
  monthYear = '';
  summary?: DashboardSummary;
  busy = false;
  statusMsg = '';
  emailStatus = 'PENDING';
  lastFileName = '';

  constructor(private api: ApiService, private excel: ExcelService) {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    this.monthYear = d.toISOString().substring(0, 7);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getDashboard(this.monthYear).subscribe({
      next: res => (this.summary = res)
    });
  }

  step1Download(): void {
    if (!this.summary) return;
    this.lastFileName = this.excel.downloadMonthlyExcel(this.summary, this.monthYear);
    this.statusMsg = 'Excel exported: ' + this.lastFileName;
  }

  step1DownloadPdf(): void {
    if (!this.summary) return;
    const pdfName = this.excel.downloadMonthlyPdf(this.summary, this.monthYear);
    this.statusMsg = 'PDF exported: ' + pdfName;
  }

  step2Email(): void {
    if (!this.summary) return;
    this.busy = true;
    const excelData = this.excel.getMonthlyExcelBase64(this.summary, this.monthYear);
    const pdfData = this.excel.getMonthlyPdfBase64(this.summary, this.monthYear);
    this.lastFileName = pdfData.fileName;

    this.api.sendMonthlyEmail({
      monthYear: this.monthYear,
      monthLabel: this.monthYear,
      fileName: excelData.fileName,
      excelBase64: excelData.base64,
      pdfFileName: pdfData.fileName,
      pdfBase64: pdfData.base64,
      summary: {
        totalReceived: this.summary.totalReceived,
        cashExpenses: this.summary.cashExpenses,
        bankExpenses: this.summary.bankExpenses,
        totalExpenses: this.summary.totalExpenses,
        cashBalance: this.summary.cashBalance,
        bankBalance: this.summary.bankBalance,
        remainingBalance: this.summary.remainingBalance
      }
    }).subscribe({
      next: res => {
        this.busy = false;
        this.emailStatus = 'EMAIL_SENT';
        this.statusMsg = 'PDF & Excel report emailed to ' + res.recipient;
      },
      error: err => {
        this.busy = false;
        alert('Email failed (month remains OPEN): ' + err.message);
      }
    });
  }

  step3ConfirmClose(): void {
    if (!confirm(`Lock ${this.monthYear} permanently and initialize the next month?`)) return;
    this.busy = true;
    this.api.closeMonth({
      monthYear: this.monthYear,
      fileName: this.lastFileName || `House_Budget_${this.monthYear}.xlsx`,
      emailStatus: this.emailStatus
    }).subscribe({
      next: res => {
        this.busy = false;
        this.statusMsg = `Month ${res.closedMonth} is now CLOSED. New month ${res.newOpenMonth} is OPEN.`;
        this.load();
      },
      error: err => {
        this.busy = false;
        alert(err.message);
      }
    });
  }
}