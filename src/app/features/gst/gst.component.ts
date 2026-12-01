import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ErpApiService } from '../../core/api/erp-api.service';

@Component({
  selector: 'app-gst',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <div>
        <h1 class="text-base font-semibold text-slate-900">GST Returns, ITC &amp; Configurable Tax Rules</h1>
        <p class="text-xs text-slate-500">Outward tax liability, eligible Input Tax Credit &amp; versioned statutory thresholds.</p>
      </div>

      @if (summary(); as g) {
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-1">
            <div class="font-semibold text-slate-800">Outward Tax (GSTR-1)</div>
            <div class="flex justify-between"><span>Taxable Value</span><span class="tabular-nums">₹ {{ g.totalOutwardTaxable | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>CGST + SGST</span><span class="tabular-nums">₹ {{ (g.outputCgst + g.outputSgst) | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>IGST</span><span class="tabular-nums">₹ {{ g.outputIgst | number:'1.2-2' }}</span></div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-1">
            <div class="font-semibold text-slate-800">Eligible Input Tax Credit</div>
            <div class="flex justify-between"><span>Inward Taxable</span><span class="tabular-nums">₹ {{ g.totalInwardTaxable | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>CGST + SGST ITC</span><span class="tabular-nums">₹ {{ (g.eligibleItcCgst + g.eligibleItcSgst) | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>IGST ITC</span><span class="tabular-nums">₹ {{ g.eligibleItcIgst | number:'1.2-2' }}</span></div>
          </div>
          <div class="bg-white border border-slate-200 rounded-md p-4 space-y-1">
            <div class="font-semibold text-slate-800">Net GST Payable (GSTR-3B)</div>
            <div class="flex justify-between"><span>Net CGST</span><span class="tabular-nums">₹ {{ g.netPayableCgst | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>Net SGST</span><span class="tabular-nums">₹ {{ g.netPayableSgst | number:'1.2-2' }}</span></div>
            <div class="flex justify-between"><span>Net IGST</span><span class="tabular-nums">₹ {{ g.netPayableIgst | number:'1.2-2' }}</span></div>
          </div>
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-md overflow-x-auto">
        <div class="px-3 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800">Versioned Tax Rules (No Hardcoded Thresholds)</div>
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th class="px-3 py-2">Rule Code</th>
              <th class="px-3 py-2">Description</th>
              <th class="px-3 py-2 text-right">Value</th>
              <th class="px-3 py-2">Effective From</th>
              <th class="px-3 py-2">Version</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (r of rules(); track r.id) {
              <tr>
                <td class="px-3 py-2 font-mono text-[11px]">{{ r.ruleCode }}</td>
                <td class="px-3 py-2">{{ r.ruleName }}</td>
                <td class="px-3 py-2 text-right tabular-nums">{{ r.numericValue | number:'1.2-2' }}</td>
                <td class="px-3 py-2">{{ r.effectiveFrom }}</td>
                <td class="px-3 py-2">v{{ r.versionNo }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class GstComponent implements OnInit {
  private readonly api = inject(ErpApiService);
  readonly summary = signal<any>(null);
  readonly rules = signal<any[]>([]);

  ngOnInit(): void {
    this.api.getGstSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.api.getTaxRules().subscribe({ next: (r) => this.rules.set(r) });
  }
}
