import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-lock-screen',
  standalone: false,
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div class="card border-0 shadow-lg rounded-4 p-4" style="max-width: 390px; width: 100%;">
        <div class="text-center mb-3">
          <img src="assets/logo.png" alt="My House Budget Logo" width="68" height="68"
               class="rounded-4 shadow-sm mb-2 object-fit-cover">
          <h4 class="fw-bold mb-1">My House Budget</h4>
          <small class="text-muted">Unlock to access dashboard (Valid for 1 hour)</small>
        </div>

        <!-- Mode Switcher -->
        <div class="btn-group w-100 mb-3" role="group">
          <button type="button" class="btn btn-sm"
                  [ngClass]="mode === 'PATTERN' ? 'btn-primary' : 'btn-outline-primary'"
                  (click)="switchMode('PATTERN')">
            <i class="bi bi-grid-3x3-gap-fill me-1"></i>Pattern Lock
          </button>
          <button type="button" class="btn btn-sm"
                  [ngClass]="mode === 'PASSWORD' ? 'btn-primary' : 'btn-outline-primary'"
                  (click)="switchMode('PASSWORD')">
            <i class="bi bi-key-fill me-1"></i>Password
          </button>
        </div>

        <!-- PATTERN LOCK PAD -->
        <div *ngIf="mode === 'PATTERN'" class="text-center">
          <p class="small text-muted mb-2">Draw your unlock pattern</p>
          <div class="pattern-board mx-auto position-relative"
               (pointerdown)="onPointerDown($event)"
               (pointermove)="onPointerMove($event)"
               (pointerup)="onPointerUp()"
               (pointercancel)="onPointerUp()">
            <svg class="position-absolute top-0 start-0 w-100 h-100" style="pointer-events: none;">
              <polyline [attr.points]="svgPoints"
                        fill="none"
                        stroke="#0d6efd"
                        stroke-width="5"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
            </svg>

            <div *ngFor="let dot of dots"
                 class="pattern-dot"
                 [class.active]="selectedDots.includes(dot)"
                 [attr.data-dot]="dot">
              <span></span>
            </div>
          </div>

          <small class="d-block text-muted mt-2 mb-3">
            {{ selectedDots.length ? 'Selected: ' + selectedDots.join(' → ') : 'Swipe across at least 4 dots' }}
          </small>

          <!-- Clear & Validate Buttons -->
          <div class="d-flex gap-2">
            <button type="button"
                    class="btn btn-outline-secondary w-50 fw-semibold"
                    (click)="clearPattern()"
                    [disabled]="busy || !selectedDots.length">
              <i class="bi bi-arrow-counterclockwise me-1"></i>Clear
            </button>
            <button type="button"
                    class="btn btn-primary w-50 fw-semibold"
                    (click)="submitPattern()"
                    [disabled]="busy || selectedDots.length < 4">
              <i class="bi bi-unlock-fill me-1"></i>{{ busy ? 'Verifying...' : 'Unlock' }}
            </button>
          </div>
        </div>

        <!-- PASSWORD INPUT FORM -->
        <form *ngIf="mode === 'PASSWORD'" (ngSubmit)="submitPassword()">
          <div class="mb-3">
            <label class="form-label small fw-semibold">Dashboard Password</label>
            <div class="input-group">
              <input [type]="showPwd ? 'text' : 'password'"
                     class="form-control"
                     [(ngModel)]="password"
                     name="password"
                     placeholder="Enter password"
                     required>
              <button type="button" class="btn btn-outline-secondary" (click)="showPwd = !showPwd">
                <i class="bi" [ngClass]="showPwd ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary w-100 fw-semibold" [disabled]="busy || !password">
            {{ busy ? 'Verifying...' : 'Unlock Dashboard' }}
          </button>
        </form>

        <div *ngIf="errorMsg" class="alert alert-danger py-2 px-3 small mt-3 mb-0 text-center">
          {{ errorMsg }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pattern-board {
      width: 240px;
      height: 240px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      touch-action: none;
      user-select: none;
      background: #f8f9fa;
      border-radius: 16px;
      border: 1px solid #dee2e6;
    }
    .pattern-dot {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pattern-dot span {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #adb5bd;
      transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .pattern-dot.active span {
      background: #0d6efd;
      transform: scale(1.35);
      box-shadow: 0 0 0 8px rgba(13, 110, 253, 0.2);
    }
  `]
})
export class LockScreenComponent {
  mode: 'PATTERN' | 'PASSWORD' = window.innerWidth < 768 ? 'PATTERN' : 'PASSWORD';
  dots = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  selectedDots: number[] = [];
  isDrawing = false;

  password = '';
  showPwd = false;
  busy = false;
  errorMsg = '';

  constructor(private auth: AuthService) {}

  switchMode(newMode: 'PATTERN' | 'PASSWORD'): void {
    this.mode = newMode;
    this.errorMsg = '';
    this.selectedDots = [];
  }

  get svgPoints(): string {
    return this.selectedDots.map(dot => {
      const col = (dot - 1) % 3;
      const row = Math.floor((dot - 1) / 3);
      const x = col * 80 + 40;
      const y = row * 80 + 40;
      return `${x},${y}`;
    }).join(' ');
  }

  onPointerDown(event: PointerEvent): void {
    if (this.busy) return;
    this.isDrawing = true;
    this.selectedDots = [];
    this.errorMsg = '';
    this.detectDotAtPoint(event.clientX, event.clientY);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDrawing || this.busy) return;
    this.detectDotAtPoint(event.clientX, event.clientY);
  }

  onPointerUp(): void {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    if (this.selectedDots.length > 0 && this.selectedDots.length < 4) {
      this.errorMsg = 'Connect at least 4 dots, then click Unlock.';
    }
  }

  clearPattern(): void {
    this.selectedDots = [];
    this.errorMsg = '';
  }

  submitPattern(): void {
    if (this.selectedDots.length < 4 || this.busy) return;
    const patternStr = this.selectedDots.join('-');
    this.busy = true;
    this.errorMsg = '';

    this.auth.loginWithPattern(patternStr).subscribe({
      next: () => {
        this.busy = false;
        this.selectedDots = [];
      },
      error: err => {
        this.busy = false;
        this.errorMsg = err.message || 'Invalid pattern';
      }
    });
  }

  private detectDotAtPoint(x: number, y: number): void {
    const el = document.elementFromPoint(x, y);
    const dotEl = el?.closest('[data-dot]') as HTMLElement | null;
    if (dotEl) {
      const dotNum = Number(dotEl.getAttribute('data-dot'));
      if (dotNum && !this.selectedDots.includes(dotNum)) {
        this.selectedDots.push(dotNum);
      }
    }
  }

  submitPassword(): void {
    if (!this.password || this.busy) return;
    this.busy = true;
    this.errorMsg = '';
    this.auth.loginWithPassword(this.password).subscribe({
      next: () => {
        this.busy = false;
        this.password = '';
      },
      error: err => {
        this.busy = false;
        this.errorMsg = err.message || 'Invalid password';
      }
    });
  }
}