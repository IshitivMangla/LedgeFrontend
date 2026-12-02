import { Component, inject, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../core/auth/auth.service';
import { TenantStore } from '../../core/tenant/tenant.store';
import { AppShellComponent } from './app-shell.component';

@Component({ template: '<span id="loaded-branch">{{ branch }}</span>' })
class BranchScreen {
  readonly branch = inject(TenantStore).branchId();
}

describe('Workspace navigation', () => {
  it('opens the compact menu and reloads the active screen when the branch changes', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: '', component: AppShellComponent, children: [
          { path: 'dashboard', component: BranchScreen },
          { path: 'transportation', component: BranchScreen },
        ] }]),
        { provide: AuthService, useValue: {
          userName: signal('Test user'), contextBusy: signal(false), contextError: signal(''),
          loadTenantContext() {},
        } },
      ],
    });
    const store = TestBed.inject(TenantStore);
    store.setCompanies([{ id: 1, code: 'C', name: 'Company', stateCode: '27', stateName: 'Maharashtra', baseCurrency: 'INR' }]);
    store.setBranches([{ id: 1, code: 'HQ', name: 'HQ', headOffice: true },
      { id: 2, code: 'B', name: 'Branch', headOffice: false }]);
    const harness = await RouterTestingHarness.create('/dashboard');
    const root = harness.routeNativeElement!;
    const menu = root.querySelector<HTMLButtonElement>('.mobile-bar button')!;
    menu.click();
    harness.detectChanges();
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    const sections = root.querySelectorAll<HTMLButtonElement>('nav button');
    expect(root.querySelectorAll('.module-links:not([hidden])')).toHaveLength(0);
    sections[0].click();
    harness.detectChanges();
    sections[1].click();
    harness.detectChanges();
    expect(sections[0].getAttribute('aria-expanded')).toBe('false');
    expect(sections[1].getAttribute('aria-expanded')).toBe('true');
    root.querySelector<HTMLAnchorElement>('a[href="/dashboard"]')!.click();
    harness.detectChanges();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('#loaded-branch')?.textContent).toBe('1');
    store.selectBranch(2);
    harness.detectChanges();
    expect(root.querySelector('#loaded-branch')?.textContent).toBe('2');
    await harness.navigateByUrl('/transportation');
    harness.detectChanges();
    expect(root.querySelector('.module-links:not([hidden]) a[aria-current="page"]')?.textContent).toBe('Transport');
  });
});
