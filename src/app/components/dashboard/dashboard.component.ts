import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import Chart from 'chart.js/auto';
import { ApiService } from '../../services/api.service';
import { DashboardSummary } from '../../models/budget.models';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('overviewBarCanvas') overviewBarCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryDoughnutCanvas') categoryDoughnutCanvas?: ElementRef<HTMLCanvasElement>;

  selectedMonth = new Date().toISOString().substring(0, 7);
  summary?: DashboardSummary;
  loading = false;

  private barChart?: Chart;
  private doughnutChart?: Chart;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadDashboard(); }
  ngOnDestroy(): void { this.destroyCharts(); }

  loadDashboard(): void {
    this.loading = true;
    this.api.getDashboard(this.selectedMonth).subscribe({
      next: data => {
        this.summary = data;
        this.loading = false;
        setTimeout(() => this.renderCharts(), 0);
      },
      error: err => { alert(err.message); this.loading = false; }
    });
  }

  private destroyCharts(): void {
    this.barChart?.destroy();
    this.doughnutChart?.destroy();
  }

  private renderCharts(): void {
    if (!this.summary) return;
    this.destroyCharts();

    if (this.overviewBarCanvas) {
      this.barChart = new Chart(this.overviewBarCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: ['Total Received', 'Total Expenses', 'Cash in Hand', 'Bank Balance', 'Remaining'],
          datasets: [{
            label: `Amount (₹) - ${this.selectedMonth}`,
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