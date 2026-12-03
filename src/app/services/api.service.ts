import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Category, DashboardSummary, Transaction } from '../models/budget.models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = environment.apiUrl;
  private token = environment.apiSecret;

  constructor(private http: HttpClient) {}

  private get<T>(action: string, extraParams: { [key: string]: string } = {}): Observable<T> {
    let params = new HttpParams().set('action', action).set('token', this.token);
    Object.keys(extraParams).forEach(k => {
      if (extraParams[k]) params = params.set(k, extraParams[k]);
    });
    return this.http.get<ApiResponse<T>>(this.baseUrl, { params }).pipe(
      map(res => {
        if (!res.success) throw new Error(res.error || 'API Error');
        return res.data;
      })
    );
  }

  private post<T>(action: string, payload: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(
      this.baseUrl,
      JSON.stringify({ action, token: this.token, ...payload }),
      { headers: { 'Content-Type': 'text/plain;charset=utf-8' } }
    ).pipe(
      map(res => {
        if (!res.success) throw new Error(res.error || 'API Error');
        return res.data;
      })
    );
  }

  getDashboard(monthYear: string): Observable<DashboardSummary> {
    return this.get<DashboardSummary>('getDashboard', { monthYear });
  }

  getCategories(): Observable<Category[]> {
    return this.get<Category[]>('getCategories');
  }

  saveCategory(cat: Partial<Category>): Observable<any> {
    return this.post<any>('saveCategory', cat);
  }

  saveTransaction(tx: Partial<Transaction>): Observable<any> {
    return this.post<any>('saveTransaction', tx);
  }

  updateTransaction(tx: Partial<Transaction>): Observable<any> {
    return this.post<any>('updateTransaction', tx);
  }

  deleteTransaction(transactionId: string): Observable<any> {
    return this.post<any>('deleteTransaction', { transactionId });
  }

  getTransactionsByDate(date: string): Observable<Transaction[]> {
    return this.get<Transaction[]>('getTransactionsByDate', { date });
  }

  closeMonth(payload: { monthYear: string; fileName: string; emailStatus: string }): Observable<any> {
    return this.post<any>('closeMonth', payload);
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

  getSettings(): Observable<{ [key: string]: string }> {
    return this.get<{ [key: string]: string }>('getSettings');
  }

  saveSettings(payload: { email?: string; password?: string; pattern?: string }): Observable<any> {
    return this.post<any>('saveSettings', payload);
  }

  verifyLogin(payload: { mode: 'PASSWORD' | 'PATTERN'; password?: string; pattern?: string }): Observable<{ authenticated: boolean; expiresInMs: number }> {
    return this.post<{ authenticated: boolean; expiresInMs: number }>('verifyLogin', payload);
  }
}