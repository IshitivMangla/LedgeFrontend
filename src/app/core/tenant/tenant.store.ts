import { Injectable, computed, signal } from '@angular/core';

export interface CompanyDto {
  id: number;
  code: string;
  name: string;
  stateName: string;
  stateCode: string;
  gstin?: string;
  baseCurrency: string;
  dateFormat?: string;
}

export interface BranchDto {
  id: number;
  code: string;
  name: string;
  headOffice: boolean;
}

export interface FinancialYearDto {
  id: number;
  label: string;
  startDate: string;
  endDate: string;
  active: boolean;
  locked: boolean;
}

@Injectable({ providedIn: 'root' })
export class TenantStore {
  private readonly _companies = signal<CompanyDto[]>([]);
  private readonly _activeCompany = signal<CompanyDto | null>(null);
  private readonly _branches = signal<BranchDto[]>([]);
  private readonly _activeBranch = signal<BranchDto | null>(null);
  private readonly _financialYears = signal<FinancialYearDto[]>([]);
  private readonly _activeFy = signal<FinancialYearDto | null>(null);

  readonly companies = this._companies.asReadonly();
  readonly activeCompany = this._activeCompany.asReadonly();
  readonly branches = this._branches.asReadonly();
  readonly activeBranch = this._activeBranch.asReadonly();
  readonly financialYears = this._financialYears.asReadonly();
  readonly activeFy = this._activeFy.asReadonly();

  readonly companyId = computed(() => this._activeCompany()?.id ?? null);
  readonly branchId = computed(() => this._activeBranch()?.id ?? null);
  readonly financialYearId = computed(() => this._activeFy()?.id ?? null);

  setCompanies(list: CompanyDto[]): void {
    this._companies.set(list);
    const savedId = Number(localStorage.getItem('bb_company_id') || '0');
    const chosen = list.find((c) => c.id === savedId) ?? list[0] ?? null;
    this.selectCompany(chosen);
  }

  updateCompany(company: CompanyDto): void {
    this._companies.update(companies => companies.map(item => item.id === company.id ? company : item));
    if (this.companyId() === company.id) this._activeCompany.set(company);
  }

  selectCompany(company: CompanyDto | null): void {
    if (this.companyId() !== (company?.id ?? null)) {
      this.setBranches([]);
      this.setFinancialYears([]);
    }
    this._activeCompany.set(company);
    if (company) {
      localStorage.setItem('bb_company_id', String(company.id));
    } else {
      localStorage.removeItem('bb_company_id');
      this._branches.set([]);
      this._activeBranch.set(null);
      this._financialYears.set([]);
      this._activeFy.set(null);
    }
  }

  setBranches(list: BranchDto[]): void {
    this._branches.set(list);
    this._activeBranch.set(list.find((b) => b.headOffice) ?? list[0] ?? null);
  }

  selectBranch(branchId: number): void {
    const found = this._branches().find((b) => b.id === branchId) ?? null;
    this._activeBranch.set(found);
  }

  setFinancialYears(list: FinancialYearDto[]): void {
    this._financialYears.set(list);
    this._activeFy.set(list.find((f) => f.active) ?? list[0] ?? null);
  }

  selectFinancialYear(fyId: number): void {
    const found = this._financialYears().find((f) => f.id === fyId) ?? null;
    this._activeFy.set(found);
  }
}
