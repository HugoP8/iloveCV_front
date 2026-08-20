import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { ApiService } from './api.service';

export interface User {
  id: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  profile?: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
    completeness: number;
    jobTitle?: string;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);
  private _loading = signal(false);

  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');
  readonly isVendor = computed(() => this._user()?.role === 'VENDOR' || this._user()?.role === 'ADMIN');
  readonly fullName = computed(() => {
    const u = this._user();
    if (!u?.profile) return u?.email ?? '';
    return `${u.profile.firstName} ${u.profile.lastName}`;
  });

  constructor(private api: ApiService, private router: Router) {
    this.restoreSession();
  }

  register(data: { firstName: string; lastName: string; email: string; password: string }) {
    this._loading.set(true);
    return this.api.post<AuthTokens>('/auth/register', data).pipe(
      tap((res) => { this.setSession(res.data); this._loading.set(false); }),
      catchError((err) => { this._loading.set(false); throw err; }),
    );
  }

  login(email: string, password: string) {
    this._loading.set(true);
    return this.api.post<AuthTokens>('/auth/login', { email, password }).pipe(
      tap((res) => { this.setSession(res.data); this._loading.set(false); }),
      catchError((err) => { this._loading.set(false); throw err; }),
    );
  }

  logout() {
    this.api.post('/auth/logout').subscribe();
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  forgotPassword(email: string) {
    return this.api.post('/auth/forgot-password', { email });
  }

  resetPassword(token: string, newPassword: string) {
    return this.api.post('/auth/reset-password', { token, newPassword });
  }

  verifyEmail(token: string) {
    return this.api.post('/auth/verify-email', { token });
  }

  refreshSession() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return of(null);
    return this.api.post<AuthTokens>('/auth/refresh', { refreshToken }).pipe(
      tap((res) => { this.setSession(res.data); }),
      catchError(() => { this.clearSession(); return of(null); }),
    );
  }

  getMe() {
    return this.api.get<User>('/auth/me').pipe(
      tap((res) => this._user.set(res.data)),
    );
  }

  private setSession(data: AuthTokens) {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    this._token.set(data.accessToken);
    this._user.set(data.user);
  }

  private clearSession() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this._token.set(null);
    this._user.set(null);
  }

  private restoreSession() {
    const token = localStorage.getItem('accessToken');
    if (token) {
      this._token.set(token);
      this.getMe().pipe(
        catchError(() => {
          // Token expired or invalid — try refresh
          return this.refreshSession();
        }),
      ).subscribe();
    }
  }
}
