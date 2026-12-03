import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import Chart from 'chart.js/auto';
import { ApiService } from '../../services/api.service';
import { DashboardSummary } from '../../models/budget.models';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  template: `
    <div class="container-fluid">
      <!-- Top Header with Brand Logo -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2 bg-white p-3 rounded-3 shadow-sm">
        <div class="d-flex align-items-center gap-3">
          <img src="assets/logo.png" alt="My House Budget Logo" width="48" height="48" class="rounded-3 shadow-sm object-fit-cover">
          <div>
            <h4 class="fw-bold mb-0">Dashboard Overview</h4>
            <small class="text-muted">My House Budget Management</small>
          </div>
        </div>
        <input type="month" class="form-control w-auto" [(ngModel)]="selectedMonth" (change)="loadDashboard()">
      </div>

      <!-- Previous Month Closing Alert -->
      <div *ngIf="summary?.previousMonthNeedsClosing" class="alert alert-warning d-flex justify-content-between align-items-center">
        <div>
          <strong>Action Required:</strong> Previous month ({{ summary?.previousMonth }}) has not been closed yet.
        </div>
        <a routerLink="/monthly-closing" class="btn btn-sm btn-warning fw-semibold">Close Now</a>
      </div>

      <div *ngIf="summary">
        <!-- Top KPI Summary Cards -->
        <div class="row g-3 mb-4">
          <!-- 1. Account Balance -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 shadow-sm p-3 h-100 border-start border-4 border-info">
              <small class="text-muted">Account Balance</small>
              <h4 class="fw-bold text-info mt-1 mb-0">₹{{ summary.bankBalance | number }}</h4>
              <small class="text-muted">Bank / Online</small>
            </div>
          </div>

          <!-- 2. Cash in Hand -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 shadow-sm p-3 h-100 border-start border-4 border-warning">
              <small class="text-muted">Cash in Hand</small>
              <h4 class="fw-bold text-dark mt-1 mb-0">₹{{ summary.cashBalance | number }}</h4>
              <small class="text-muted">Allocated: ₹{{ summary.cashAllocation | number }}</small>
            </div>
          </div>

          <!-- 3. Remaining Balance -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 shadow-sm p-3 h-100 border-start border-4 border-primary">
              <small class="text-muted">Remaining Balance</small>
              <h4 class="fw-bold text-primary mt-1 mb-0">₹{{ summary.remainingBalance | number }}</h4>
              <small class="text-muted">Bank + Cash</small>
            </div>
          </div>

          <!-- 4. Avg Budget / Day (HIGHLIGHTED CARD) -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 p-3 h-100 text-white"
                 style="background: linear-gradient(135deg, #0d6efd 0%, #4f46e5 100%); box-shadow: 0 8px 20px rgba(13, 110, 253, 0.35);">
              <div class="d-flex justify-content-between align-items-center">
                <small class="fw-semibold text-white-50">Avg Budget / Day</small>
                <span class="badge bg-warning text-dark" style="font-size: 0.65rem;">DAILY LIMIT</span>
              </div>
              <h3 class="fw-bold text-white mt-1 mb-0">₹{{ dailyAllowance | number:'1.0-0' }}</h3>
              <small class="text-white-50 mt-1"><i class="bi bi-calendar-check me-1"></i>{{ remainingDaysLabel }}</small>
            </div>
          </div>

          <!-- 5. Total Expenses -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 shadow-sm p-3 h-100 border-start border-4 border-danger">
              <small class="text-muted">Total Expenses</small>
              <h4 class="fw-bold text-danger mt-1 mb-0">₹{{ summary.totalExpenses | number }}</h4>
            </div>
          </div>

          <!-- 6. Total Received -->
          <div class="col-6 col-md-4 col-xl-2">
            <div class="card border-0 shadow-sm p-3 h-100 border-start border-4 border-success">
              <small class="text-muted">Total Received</small>
              <h4 class="fw-bold text-success mt-1 mb-0">₹{{ summary.totalReceived | number }}</h4>
            </div>
          </div>
        </div>

        <!-- Visual Charts Section -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-lg-7">
            <div class="card border-0 shadow-sm p-3 h-100">
              <h6 class="fw-bold mb-3">Monthly Financial Comparison</h6>
              <div style="height: 260px;">
                <canvas #overviewBarCanvas></canvas>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-5">
            <div class="card border-0 shadow-sm p-3 h-100">
              <h6 class="fw-bold mb-3">Expenses by Category</h6>
              <div style="height: 260px;">
                <canvas #categoryDoughnutCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- Income Breakdown -->
        <div class="card border-0 shadow-sm p-3">
          <h6 class="fw-bold mb-3">Monthly Income Breakdown</h6>
          <div class="table-responsive">
            <table class="table table-sm mb-0">
              <thead><tr><th>Income Source</th><th class="text-end">Amount</th></tr></thead>
              <tbody>
                <tr><td>Salary 1</td><td class="text-end">₹{{ summary.salary1 | number }}</td></tr>
                <tr><td>Salary 2</td><td class="text-end">₹{{ summary.salary2 | number }}</td></tr>
                <tr><td>Other Received</td><td class="text-end">₹{{ summary.otherReceived | number }}</td></tr>
                <tr class="table-primary fw-bold"><td>Total Received</td><td class="text-end">₹{{ summary.totalReceived | number }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('overviewBarCanvas') overviewBarCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryDoughnutCanvas') categoryDoughnutCanvas?: ElementRef<HTMLCanvasElement>;

  selectedMonth = new Date().toISOString().substring(0, 7);
  summary?: DashboardSummary;
  dailyAllowance = 0;
  remainingDaysLabel = '';

  private barChart?: Chart;
  private doughnutChart?: Chart;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    this.barChart?.destroy();
    this.doughnutChart?.destroy();
  }

  loadDashboard(): void {
    this.api.getDashboard(this.selectedMonth).subscribe({
      next: res => {
        this.summary = res;
        this.calculateDailyAllowance();
        setTimeout(() => this.renderCharts(), 0);
      },
      error: err => console.error(err)
    });
  }

  private calculateDailyAllowance(): void {
    if (!this.summary) return;

    const [year, month] = this.selectedMonth.split('-').map(Number);
    const totalDaysInMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    let daysLeft = totalDaysInMonth;

    if (this.selectedMonth === currentMonthStr) {
      daysLeft = Math.max(1, totalDaysInMonth - today.getDate() + 1);
      this.remainingDaysLabel = `For ${daysLeft} days left`;
    } else if (this.selectedMonth > currentMonthStr) {
      daysLeft = totalDaysInMonth;
      this.remainingDaysLabel = `For ${daysLeft} days`;
    } else {
      daysLeft = 0;
      this.remainingDaysLabel = 'Month ended';
    }

    if (daysLeft > 0 && this.summary.remainingBalance > 0) {
      this.dailyAllowance = this.summary.remainingBalance / daysLeft;
    } else {
      this.dailyAllowance = 0;
    }
  }

  private renderCharts(): void {
    if (!this.summary) return;
    this.barChart?.destroy();
    this.doughnutChart?.destroy();

    if (this.overviewBarCanvas) {
      this.barChart = new Chart(this.overviewBarCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: ['Total Received', 'Total Expenses', 'Cash in Hand', 'Account Balance', 'Remaining'],
          datasets: [{
            label: 'Amount (₹)',
            data: [
              this.summary.totalReceived,
              this.summary.totalExpenses,
              this.summary.cashBalance,
              this.summary.bankBalance,
              this.summary.remainingBalance
            ],
            backgroundColor: ['#198754', '#dc3545', '#ffc107', '#0dcaf0', '#0d6efd'],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }

    if (this.categoryDoughnutCanvas) {
      const labels = Object.keys(this.summary.categoryTotals);
      const values = Object.values(this.summary.categoryTotals);

      this.doughnutChart = new Chart(this.categoryDoughnutCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: labels.length ? labels : ['No Expenses Yet'],
          datasets: [{
            data: values.length ? values : [1],
            backgroundColor: values.length
              ? ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14', '#20c997', '#0dcaf0', '#6c757d', '#d63384']
              : ['#e9ecef']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }
  }
}