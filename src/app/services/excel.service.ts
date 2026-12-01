import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DashboardSummary, Transaction } from '../models/budget.models';

@Injectable({ providedIn: 'root' })
export class ExcelService {

  // ==================== DAILY EXCEL & PDF ====================

  private buildDailyWorkbook(date: string, transactions: Transaction[]): { workbook: XLSX.WorkBook; fileName: string } {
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

    return { workbook: wb, fileName: `House_Budget_${date}.xlsx` };
  }

  exportDailyExcel(date: string, transactions: Transaction[]): void {
    const { workbook, fileName } = this.buildDailyWorkbook(date, transactions);
    XLSX.writeFile(workbook, fileName);
  }

  getDailyExcelBase64(date: string, transactions: Transaction[]): { base64: string; fileName: string } {
    const { workbook, fileName } = this.buildDailyWorkbook(date, transactions);
    const base64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
    return { base64, fileName };
  }

  private buildDailyPdfDoc(date: string, transactions: Transaction[]): { doc: jsPDF; fileName: string } {
    const doc = new jsPDF();
    const fileName = `House_Budget_${date}.pdf`;
    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

    doc.setFontSize(16);
    doc.text(`Household Budget - Daily Report (${date})`, 14, 18);

    autoTable(doc, {
      startY: 24,
      head: [['Metric', 'Amount (INR)']],
      body: [
        ['Daily Received', `Rs. ${totalIncome.toLocaleString('en-IN')}`],
        ['Daily Expenses', `Rs. ${totalExpense.toLocaleString('en-IN')}`],
        ['Daily Net Balance', `Rs. ${(totalIncome - totalExpense).toLocaleString('en-IN')}`]
      ],
      theme: 'grid',
      headStyles: { fillColor: [13, 110, 253] }
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Type', 'Category', 'Mode', 'Description', 'Amount (INR)']],
      body: transactions.map(t => [
        t.type,
        t.category,
        t.paymentMode,
        t.description || '-',
        `Rs. ${t.amount.toLocaleString('en-IN')}`
      ]),
      theme: 'striped',
      headStyles: { fillColor: [33, 37, 41] }
    });

    return { doc, fileName };
  }

  exportDailyPdf(date: string, transactions: Transaction[]): void {
    const { doc, fileName } = this.buildDailyPdfDoc(date, transactions);
    doc.save(fileName);
  }

  getDailyPdfBase64(date: string, transactions: Transaction[]): { base64: string; fileName: string } {
    const { doc, fileName } = this.buildDailyPdfDoc(date, transactions);
    const dataUri = doc.output('datauristring');
    const base64 = dataUri.split(',')[1];
    return { base64, fileName };
  }

  // ==================== MONTHLY EXCEL & PDF ====================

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

  private buildMonthlyPdfDoc(summary: DashboardSummary, monthLabel: string): { doc: jsPDF; fileName: string } {
    const doc = new jsPDF();
    const safeLabel = monthLabel.replace(/\s+/g, '_');
    const fileName = `House_Budget_${safeLabel}.pdf`;

    doc.setFontSize(16);
    doc.text(`Household Budget - Monthly Report (${monthLabel})`, 14, 18);

    autoTable(doc, {
      startY: 24,
      head: [['Summary Item', 'Amount (INR)']],
      body: [
        ['Salary 1', `Rs. ${summary.salary1.toLocaleString('en-IN')}`],
        ['Salary 2', `Rs. ${summary.salary2.toLocaleString('en-IN')}`],
        ['Other Received', `Rs. ${summary.otherReceived.toLocaleString('en-IN')}`],
        ['Total Received', `Rs. ${summary.totalReceived.toLocaleString('en-IN')}`],
        ['Cash Allocation', `Rs. ${summary.cashAllocation.toLocaleString('en-IN')}`],
        ['Cash Expenses', `Rs. ${summary.cashExpenses.toLocaleString('en-IN')}`],
        ['Bank / Online Expenses', `Rs. ${summary.bankExpenses.toLocaleString('en-IN')}`],
        ['Total Expenses', `Rs. ${summary.totalExpenses.toLocaleString('en-IN')}`],
        ['Cash in Hand Balance', `Rs. ${summary.cashBalance.toLocaleString('en-IN')}`],
        ['Available Bank Balance', `Rs. ${summary.bankBalance.toLocaleString('en-IN')}`],
        ['Remaining Balance', `Rs. ${summary.remainingBalance.toLocaleString('en-IN')}`]
      ],
      theme: 'grid',
      headStyles: { fillColor: [13, 110, 253] }
    });

    const categoryEntries = Object.entries(summary.categoryTotals);
    if (categoryEntries.length) {
      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Expense Category', 'Total Spent (INR)']],
        body: categoryEntries.map(([cat, amt]) => [cat, `Rs. ${amt.toLocaleString('en-IN')}`]),
        theme: 'striped',
        headStyles: { fillColor: [25, 135, 84] }
      });
    }

    if (summary.transactions.length) {
      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Date', 'Type', 'Category', 'Mode', 'Description', 'Amount (INR)']],
        body: summary.transactions.map(t => [
          t.date,
          t.type,
          t.category,
          t.paymentMode,
          t.description || '-',
          `Rs. ${t.amount.toLocaleString('en-IN')}`
        ]),
        theme: 'striped',
        headStyles: { fillColor: [33, 37, 41] }
      });
    }

    return { doc, fileName };
  }

  downloadMonthlyPdf(summary: DashboardSummary, monthLabel: string): string {
    const { doc, fileName } = this.buildMonthlyPdfDoc(summary, monthLabel);
    doc.save(fileName);
    return fileName;
  }

  getMonthlyPdfBase64(summary: DashboardSummary, monthLabel: string): { base64: string; fileName: string } {
    const { doc, fileName } = this.buildMonthlyPdfDoc(summary, monthLabel);
    const dataUri = doc.output('datauristring');
    const base64 = dataUri.split(',')[1];
    return { base64, fileName };
  }
}