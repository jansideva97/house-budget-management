import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { IncomeComponent } from './components/income/income.component';
import { CashInHandComponent } from './components/cash-in-hand/cash-in-hand.component';
import { AddExpenseComponent } from './components/add-expense/add-expense.component';
import { ExpenseHistoryComponent } from './components/expense-history/expense-history.component';
import { DailyReportComponent } from './components/daily-report/daily-report.component';
import { MonthlyReportComponent } from './components/monthly-report/monthly-report.component';
import { MonthlyClosingComponent } from './components/monthly-closing/monthly-closing.component';
import { SettingsComponent } from './components/settings/settings.component';
import { LockScreenComponent } from './components/lock-screen/lock-screen.component';
import { LoadingInterceptor } from './services/loading.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    IncomeComponent,
    CashInHandComponent,
    AddExpenseComponent,
    ExpenseHistoryComponent,
    DailyReportComponent,
    MonthlyReportComponent,
    MonthlyClosingComponent,
    SettingsComponent,
    LockScreenComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}