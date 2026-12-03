import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-settings',
  standalone: false,
  template: `
    <div class="container" style="max-width: 600px;">
      <h3 class="fw-bold mb-3">Application Settings</h3>
      <div class="card border-0 shadow-sm p-4">
        <form (ngSubmit)="save()">
          <div class="mb-3">
            <label class="form-label fw-semibold">Monthly & Daily Report Recipient Email</label>
            <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="example@gmail.com" required>
            <small class="text-muted">Monthly and daily PDF/Excel reports will be sent to this address.</small>
          </div>

          <hr class="my-4">
          <h6 class="fw-bold mb-3"><i class="bi bi-shield-lock me-1"></i>Dashboard Security (1-Hour Session)</h6>

          <div class="mb-3">
            <label class="form-label fw-semibold">Update Login Password</label>
            <input type="password" class="form-control" [(ngModel)]="newPassword" name="newPassword" placeholder="Leave blank to keep current password">
            <small class="text-muted">Default password if not set: <code>admin123</code></small>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold">Update Mobile Unlock Pattern (Dots 1–9)</label>
            <input type="text" class="form-control" [(ngModel)]="newPattern" name="newPattern" placeholder="e.g. 1-2-3-6-9 (leave blank to keep current)">
            <small class="text-muted">Grid numbers: Top row <code>1-2-3</code>, Middle <code>4-5-6</code>, Bottom <code>7-8-9</code>. Default: <code>1-2-3-6-9</code></small>
          </div>

          <button type="submit" class="btn btn-primary" [disabled]="saving">
            {{ saving ? 'Saving...' : 'Save Settings' }}
          </button>
          <span *ngIf="savedMsg" class="text-success ms-3 fw-semibold">{{ savedMsg }}</span>
        </form>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  email = '';
  newPassword = '';
  newPattern = '';
  saving = false;
  savedMsg = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getSettings().subscribe({
      next: s => (this.email = s['notification_email'] || '')
    });
  }

  save(): void {
    this.saving = true;
    this.savedMsg = '';
    this.api.saveSettings({
      email: this.email,
      password: this.newPassword.trim(),
      pattern: this.newPattern.trim()
    }).subscribe({
      next: () => {
        this.saving = false;
        this.newPassword = '';
        this.newPattern = '';
        this.savedMsg = 'Settings saved!';
      },
      error: err => {
        this.saving = false;
        alert(err.message);
      }
    });
  }
}