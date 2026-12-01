import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { IncomeComponent } from './components/income/income.component';
import { CashInHandComponent } from './components/cash-in-hand/cash-in-hand.component';
import { AddExpenseComponent } from './components/add-expense/add-expense.component';
import { ExpenseHistoryComponent } from './components/expense-history/expense-history.component';
import { DailyReportComponent } from './components/daily-report/daily-report.component';
import { MonthlyReportComponent } from './components/monthly-report/monthly-report.component';
import { MonthlyClosingComponent } from './components/monthly-closing/monthly-closing.component';
import { SettingsComponent } from './components/settings/settings.component';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'income', component: IncomeComponent },
  { path: 'cash-in-hand', component: CashInHandComponent },
  { path: 'add-expense', component: AddExpenseComponent },
  { path: 'expense-history', component: ExpenseHistoryComponent },
  { path: 'daily-report', component: DailyReportComponent },
  { path: 'monthly-report', component: MonthlyReportComponent },
  { path: 'monthly-closing', component: MonthlyClosingComponent },
  { path: 'settings', component: SettingsComponent },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}