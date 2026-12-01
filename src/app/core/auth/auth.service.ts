import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { CompanyDto, BranchDto, FinancialYearDto, TenantStore } from '../tenant/tenant.store';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: number;
  email: string;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tenant = inject(TenantStore);

  private readonly _accessToken = signal<string | null>(localStorage.getItem('bb_access_token'));
  private readonly _refreshToken = signal<string | null>(localStorage.getItem('bb_refresh_token'));
  private readonly _userEmail = signal<string | null>(localStorage.getItem('bb_user_email'));
  private readonly _userName = signal<string | null>(localStorage.getItem('bb_user_name'));

  readonly isAuthenticated = computed(() => Boolean(this._accessToken()));
  readonly userEmail = this._userEmail.asReadonly();
  readonly userName = this._userName.asReadonly();

  getAccessToken(): string | null {
    return this._accessToken();
  }

  getRefreshToken(): string | null {
    return this._refreshToken();
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/v1/auth/login', { email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(email: string, fullName: string, phone: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/v1/auth/register', { email, fullName, phone, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  refresh(): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/v1/auth/refresh', { refreshToken: this._refreshToken() })
      .pipe(tap((res) => this.persistSession(res)));
  }

  loadTenantContext(): void {
    if (!this.isAuthenticated()) {
      return;
    }
    this.http.get<CompanyDto[]>('/api/v1/companies').subscribe({
      next: (companies) => {
        this.tenant.setCompanies(companies);
        const active = this.tenant.activeCompany();
        if (active) {
          this.refreshCompanyMetadata();
        }
      },
    });
  }

  refreshCompanyMetadata(): void {
    this.http.get<BranchDto[]>('/api/v1/companies/current/branches').subscribe({
      next: (branches) => this.tenant.setBranches(branches),
    });
    this.http.get<FinancialYearDto[]>('/api/v1/companies/current/financial-years').subscribe({
      next: (fys) => this.tenant.setFinancialYears(fys),
    });
  }

  logout(): void {
    const rt = this._refreshToken();
    if (rt) {
      this.http.post('/api/v1/auth/logout', { refreshToken: rt }).subscribe({ error: () => {} });
    }
    localStorage.removeItem('bb_access_token');
    localStorage.removeItem('bb_refresh_token');
    localStorage.removeItem('bb_user_email');
    localStorage.removeItem('bb_user_name');
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._userEmail.set(null);
    this._userName.set(null);
    this.tenant.setCompanies([]);
    void this.router.navigateByUrl('/login');
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem('bb_access_token', res.accessToken);
    localStorage.setItem('bb_refresh_token', res.refreshToken);
    localStorage.setItem('bb_user_email', res.email);
    localStorage.setItem('bb_user_name', res.fullName);
    this._accessToken.set(res.accessToken);
    this._refreshToken.set(res.refreshToken);
    this._userEmail.set(res.email);
    this._userName.set(res.fullName);
  }
}
