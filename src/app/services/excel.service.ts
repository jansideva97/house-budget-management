import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { DashboardSummary, Transaction } from '../models/budget.models';

@Injectable({ providedIn: 'root' })
export class ExcelService {

  exportDailyExcel(date: string, transactions: Transaction[]): void {
    const incomes = transactions.filter(t => t.type === 'INCOME');
    const expenses = transactions.filter(t => t.type === 'EXPENSE');
    const cashTxns = transactions.filter(t => t.type === 'CASH_ALLOCATION' || t.type === 'CASH_RETURN');

    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

    const summarySheetData = [
      { Metric: 'Selected Date', Value: date },
      { Metric: 'Daily Income Total (₹)', Value: totalIncome },
      { Metric: 'Daily Expense Total (₹)', Value: totalExpense },
      { Metric: 'Daily Net Balance (₹)', Value: totalIncome - totalExpense }
    ];

    const detailRows = transactions.map(t => ({
      'Transaction ID': t.transactionId,
      'Date': t.date,
      'Type': t.type,
      'Category': t.category,
      'Amount (₹)': t.amount,
      'Payment Mode': t.paymentMode,
      'Description': t.description
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summarySheetData), 'Daily Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detailRows), 'Transactions');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cashTxns), 'Cash Details');

    XLSX.writeFile(wb, `House_Budget_${date}.xlsx`);
  }

  buildMonthlyWorkbook(summary: DashboardSummary, monthLabel: string): { workbook: XLSX.WorkBook; fileName: string } {
    const wb = XLSX.utils.book_new();

    const summaryRows = [
      { Item: 'Month', Amount: monthLabel },
      { Item: 'Salary 1', Amount: summary.salary1 },
      { Item: 'Salary 2', Amount: summary.salary2 },
      { Item: 'Other Received', Amount: summary.otherReceived },
      { Item: 'Total Received', Amount: summary.totalReceived },
      { Item: 'Cash Allocation', Amount: summary.cashAllocation },
      { Item: 'Total Cash Expenses', Amount: summary.cashExpenses },
      { Item: 'Total Bank/Online Expenses', Amount: summary.bankExpenses },
      { Item: 'Total Expenses', Amount: summary.totalExpenses },
      { Item: 'Cash in Hand Balance', Amount: summary.cashBalance },
      { Item: 'Available Bank Balance', Amount: summary.bankBalance },
      { Item: 'Remaining Balance', Amount: summary.remainingBalance }
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Monthly Summary');

    const incomeRows = summary.transactions
      .filter(t => t.type === 'INCOME')
      .map(t => ({ Date: t.date, Category: t.category, Amount: t.amount, Description: t.description }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(incomeRows), 'Income Details');

    const expenseRows = summary.transactions
      .filter(t => t.type === 'EXPENSE')
      .map(t => ({
        Date: t.date,
        Category: t.category,
        Amount: t.amount,
        'Payment Mode': t.paymentMode,
        Description: t.description
      }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expenseRows), 'Expense Details');

    const categoryRows = Object.entries(summary.categoryTotals).map(([category, total]) => ({
      Category: category,
      'Total Spent (₹)': total
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(categoryRows), 'Category Summary');

    const dailyMap: { [date: string]: { Date: string; Income: number; Expenses: number } } = {};
    summary.transactions.forEach(t => {
      if (!dailyMap[t.date]) dailyMap[t.date] = { Date: t.date, Income: 0, Expenses: 0 };
      if (t.type === 'INCOME') dailyMap[t.date].Income += t.amount;
      if (t.type === 'EXPENSE') dailyMap[t.date].Expenses += t.amount;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.values(dailyMap)), 'Daily Summary');

    const cashRows = summary.transactions
      .filter(t => t.type === 'CASH_ALLOCATION' || t.type === 'CASH_RETURN' || t.paymentMode === 'Cash')
      .map(t => ({
        Date: t.date,
        Type: t.type,
        Category: t.category,
        Amount: t.amount,
        Description: t.description
      }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cashRows), 'Cash Summary');

    const safeLabel = monthLabel.replace(/\s+/g, '_');
    return { workbook: wb, fileName: `House_Budget_${safeLabel}.xlsx` };
  }

  downloadMonthlyExcel(summary: DashboardSummary, monthLabel: string): string {
    const { workbook, fileName } = this.buildMonthlyWorkbook(summary, monthLabel);
    XLSX.writeFile(workbook, fileName);
    return fileName;
  }

  getMonthlyExcelBase64(summary: DashboardSummary, monthLabel: string): { base64: string; fileName: string } {
    const { workbook, fileName } = this.buildMonthlyWorkbook(summary, monthLabel);
    const base64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
    return { base64, fileName };
  }
}