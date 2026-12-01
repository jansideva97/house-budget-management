import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import Chart from 'chart.js/auto';
import { ApiService } from '../../services/api.service';
import { ExcelService } from '../../services/excel.service';
import { DashboardSummary } from '../../models/budget.models';

@Component({
  selector: 'app-monthly-report',
  standalone: false,
  template: `
    <div class="container-fluid">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <h3 class="fw-bold mb-0">Monthly Financial Report</h3>
        <div class="d-flex flex-wrap gap-2">
          <input type="month" class="form-control w-auto" [(ngModel)]="monthYear" (change)="load()">
          <button class="btn btn-success" (click)="download()" [disabled]="!summary">
            <i class="bi bi-file-earmark-excel me-1"></i>Download Excel
          </button>
          <button class="btn btn-danger" (click)="downloadPdf()" [disabled]="!summary">
            <i class="bi bi-file-earmark-pdf me-1"></i>Download PDF
          </button>
          <button class="btn btn-primary" (click)="emailReport()" [disabled]="!summary || sendingEmail">
            <i class="bi bi-envelope me-1"></i>{{ sendingEmail ? 'Sending...' : 'Email Report' }}
          </button>
        </div>
      </div>

      <div *ngIf="summary">
        <div class="card border-0 shadow-sm p-3 mb-4">
          <h5 class="fw-bold mb-3">Date-Wise Income vs. Expenses ({{ monthYear }})</h5>
          <div style="height: 280px;">
            <canvas #dailyTrendCanvas></canvas>
          </div>
        </div>

        <div class="card border-0 shadow-sm p-4">
          <h5 class="fw-bold">Category-Wise Expenses ({{ monthYear }})</h5>
          <div class="table-responsive mt-3">
            <table class="table table-bordered table-hover mb-0">
              <thead class="table-light">
                <tr><th>Category</th><th class="text-end">Total Spent (₹)</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of summary.categoryTotals | keyvalue">
                  <td>{{ item.key }}</td>
                  <td class="text-end fw-bold">₹{{ item.value | number }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class MonthlyReportComponent implements OnInit, OnDestroy {
  @ViewChild('dailyTrendCanvas') dailyTrendCanvas?: ElementRef<HTMLCanvasElement>;

  monthYear = new Date().toISOString().substring(0, 7);
  summary?: DashboardSummary;
  sendingEmail = false;
  private trendChart?: Chart;

  constructor(private api: ApiService, private excel: ExcelService) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.trendChart?.destroy();
  }

  load(): void {
    this.api.getDashboard(this.monthYear).subscribe({
      next: res => {
        this.summary = res;
        setTimeout(() => this.renderDailyTrendChart(), 0);
      }
    });
  }

  private renderDailyTrendChart(): void {
    if (!this.summary || !this.dailyTrendCanvas) return;
    this.trendChart?.destroy();

    const dailyMap: { [date: string]: { income: number; expense: number } } = {};
    this.summary.transactions.forEach(t => {
      if (!dailyMap[t.date]) dailyMap[t.date] = { income: 0, expense: 0 };
      if (t.type === 'INCOME') dailyMap[t.date].income += t.amount;
      if (t.type === 'EXPENSE') dailyMap[t.date].expense += t.amount;
    });

    const sortedDates = Object.keys(dailyMap).sort();
    this.trendChart = new Chart(this.dailyTrendCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: sortedDates,
        datasets: [
          { label: 'Daily Income (₹)', data: sortedDates.map(d => dailyMap[d].income), backgroundColor: '#198754', borderRadius: 4 },
          { label: 'Daily Expenses (₹)', data: sortedDates.map(d => dailyMap[d].expense), backgroundColor: '#dc3545', borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  download(): void {
    if (this.summary) this.excel.downloadMonthlyExcel(this.summary, this.monthYear);
  }

  downloadPdf(): void {
    if (this.summary) this.excel.downloadMonthlyPdf(this.summary, this.monthYear);
  }

  emailReport(): void {
    if (!this.summary) return;
    this.sendingEmail = true;
    const excelData = this.excel.getMonthlyExcelBase64(this.summary, this.monthYear);
    const pdfData = this.excel.getMonthlyPdfBase64(this.summary, this.monthYear);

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
        this.sendingEmail = false;
        alert('Monthly PDF & Excel report emailed to ' + res.recipient);
      },
      error: err => {
        this.sendingEmail = false;
        alert('Email failed: ' + err.message);
      }
    });
  }
}