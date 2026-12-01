import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Category, DashboardSummary, Transaction } from '../models/budget.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private url = environment.apiUrl;
  private token = environment.apiSecret;
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'text/plain;charset=utf-8' })
  };

  constructor(private http: HttpClient) {}

  private post<T>(action: string, payload: any = {}): Observable<T> {
    const body = JSON.stringify({ ...payload, action, token: this.token });
    return this.http.post<any>(this.url, body, this.httpOptions).pipe(
      map(res => {
        if (!res.success) throw new Error(res.error || 'API Error');
        return res.data as T;
      })
    );
  }

  getDashboard(monthYear: string): Observable<DashboardSummary> {
    return this.http.get<any>(`${this.url}?action=getDashboard&monthYear=${monthYear}&token=${this.token}`).pipe(
      map(res => {
        if (!res.success) throw new Error(res.error);
        return res.data;
      })
    );
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<any>(`${this.url}?action=getCategories&token=${this.token}`).pipe(
      map(res => res.data)
    );
  }

  saveCategory(cat: Category): Observable<any> {
    return this.post('saveCategory', cat);
  }

  saveTransaction(tx: Transaction): Observable<any> {
    return this.post('saveTransaction', tx);
  }

  updateTransaction(tx: Transaction): Observable<any> {
    return this.post('updateTransaction', tx);
  }

  deleteTransaction(transactionId: string): Observable<any> {
    return this.post('deleteTransaction', { transactionId });
  }

  getTransactionsByDate(date: string): Observable<Transaction[]> {
    return this.http.get<any>(`${this.url}?action=getTransactionsByDate&date=${date}&token=${this.token}`).pipe(
      map(res => res.data)
    );
  }
sendMonthlyEmail(payload: {
    reportType?: 'DAILY' | 'MONTHLY';
    reportTitle?: string;
    monthYear: string;
    monthLabel: string;
    fileName: string;
    excelBase64: string;
    pdfFileName?: string;
    pdfBase64?: string;
    summary?: {
      totalReceived: number;
      cashExpenses: number;
      bankExpenses: number;
      totalExpenses: number;
      cashBalance?: number;
      bankBalance?: number;
      remainingBalance: number;
    };
  }): Observable<any> {
    return this.post<any>('sendMonthlyReportEmail', payload);
  }
  closeMonth(payload: { monthYear: string; fileName: string; emailStatus: string }): Observable<any> {
    return this.post('closeMonth', payload);
  }

  getSettings(): Observable<any> {
    return this.http.get<any>(`${this.url}?action=getSettings&token=${this.token}`).pipe(
      map(res => res.data)
    );
  }

  saveSettings(email: string): Observable<any> {
    return this.post('saveSettings', { email });
  }
  
}