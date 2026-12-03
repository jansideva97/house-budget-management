import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';

const SESSION_EXPIRY_KEY = 'hbm_session_expires_at';
const ONE_HOUR_MS = 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private unlockedSubject = new BehaviorSubject<boolean>(this.hasValidSession());
  isUnlocked$ = this.unlockedSubject.asObservable();
  private expiryTimer: any;

  constructor(private api: ApiService) {
    this.scheduleAutoLock();
  }

  hasValidSession(): boolean {
    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY) || 0);
    return Date.now() < expiresAt;
  }

  getRemainingMinutes(): number {
    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY) || 0);
    const diff = expiresAt - Date.now();
    return diff > 0 ? Math.ceil(diff / 60000) : 0;
  }

  loginWithPassword(password: string): Observable<any> {
    return this.api.verifyLogin({ mode: 'PASSWORD', password }).pipe(
      tap(() => this.startOneHourSession())
    );
  }

  loginWithPattern(pattern: string): Observable<any> {
    return this.api.verifyLogin({ mode: 'PATTERN', pattern }).pipe(
      tap(() => this.startOneHourSession())
    );
  }

  private startOneHourSession(): void {
    const expiresAt = Date.now() + ONE_HOUR_MS;
    localStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAt));
    this.unlockedSubject.next(true);
    this.scheduleAutoLock();
  }

  private scheduleAutoLock(): void {
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY) || 0);
    const remaining = expiresAt - Date.now();

    if (remaining > 0) {
      this.expiryTimer = setTimeout(() => this.lock(), remaining);
    } else {
      this.unlockedSubject.next(false);
    }
  }

  lock(): void {
    localStorage.removeItem(SESSION_EXPIRY_KEY);
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    this.unlockedSubject.next(false);
  }
}