import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoadingService } from './services/loading.service';
import { AuthService } from './services/auth.service';
import { APP_VERSION } from './version';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false
})
export class AppComponent implements OnInit {
  appVersion = APP_VERSION.version;
  updateAvailable = false;
  latestServerVersion = '';

  constructor(
    public loadingService: LoadingService,
    public auth: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.checkForNewBuild();
  }

  checkForNewBuild(): void {
    const url = `assets/version.json?t=${Date.now()}`;
    this.http.get<{ version: string }>(url).subscribe({
      next: (res) => {
        if (res?.version && res.version !== this.appVersion) {
          this.latestServerVersion = res.version;
          this.updateAvailable = true;
        }
      },
      error: () => {}
    });
  }

  reloadLatestBuild(): void {
    window.location.reload();
  }

  lockApp(): void {
    this.auth.lock();
  }
}