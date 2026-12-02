import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform, inject } from '@angular/core';
import { TenantStore } from '../../core/tenant/tenant.store';

@Pipe({ name: 'companyDate', standalone: true, pure: false })
export class CompanyDatePipe implements PipeTransform {
  private readonly tenant = inject(TenantStore);
  private readonly datePipe = new DatePipe('en-IN');

  transform(value: string | Date | number | null | undefined, includeTime = false): string {
    if (value == null || value === '') return '';
    const dateFormat = this.tenant.activeCompany()?.dateFormat === 'yyyy-MM-dd' ? 'yyyy-MM-dd' : 'dd-MM-yyyy';
    return this.datePipe.transform(value, includeTime ? `${dateFormat} HH:mm` : dateFormat, undefined, 'en-IN') ?? '';
  }
}
