import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { TenantStore } from '../tenant/tenant.store';

function resolveApiUrl(url: string): string {
  if (!url.startsWith('/api/')) {
    return url;
  }
  const base = (
    globalThis as unknown as { __LEDGE_ENV__?: { apiUrl?: string } }
  ).__LEDGE_ENV__?.apiUrl?.trim().replace(/\/+$/, '');
  return base ? `${base}${url}` : url;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const tenant = inject(TenantStore);
  const resolvedUrl = resolveApiUrl(req.url);

  const isAuthCall = req.url.includes('/api/v1/auth/login')
    || req.url.includes('/api/v1/auth/register')
    || req.url.includes('/api/v1/auth/refresh');

  let headers = req.headers;
  const token = auth.getAccessToken();
  if (token && !isAuthCall) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }
  const companyId = tenant.companyId();
  if (companyId) {
    headers = headers.set('X-Company-Id', String(companyId));
  }
  const branchId = tenant.branchId();
  if (branchId) {
    headers = headers.set('X-Branch-Id', String(branchId));
  }
  const fyId = tenant.financialYearId();
  if (fyId) {
    headers = headers.set('X-Financial-Year-Id', String(fyId));
  }

  return next(req.clone({ url: resolvedUrl, headers })).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !isAuthCall && auth.getRefreshToken()) {
        return auth.refresh().pipe(
          switchMap((res) =>
            next(
              req.clone({
                url: resolvedUrl,
                headers: headers.set('Authorization', `Bearer ${res.accessToken}`),
              })
            )
          ),
          catchError((refreshErr) => {
            auth.logout();
            return throwError(() => refreshErr);
          })
        );
      }
      return throwError(() => err);
    })
  );
};
