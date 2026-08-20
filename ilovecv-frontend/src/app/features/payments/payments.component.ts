import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8 animate-fadeIn">
      <div class="page-header">
        <h1 class="page-title">Billing & Plans</h1>
        <p class="page-subtitle">Choose the plan that fits your needs</p>
      </div>

      <!-- Current plan banner -->
      @if (myPlan()) {
        <div class="bg-gradient-to-r from-brand-500 to-purple-600 rounded-2xl p-6 text-white flex items-center justify-between">
          <div>
            <p class="text-brand-100 text-sm font-medium">Current Plan</p>
            <h3 class="text-2xl font-bold mt-1">{{ myPlan().plan.name }}</h3>
            @if (myPlan().endDate) {
              <p class="text-brand-200 text-sm mt-1">Renews {{ myPlan().endDate | date:'mediumDate' }}</p>
            }
          </div>
          @if (myPlan().plan.type !== 'PRO') {
            <div class="text-right">
              <p class="text-brand-100 text-sm">Upgrade and unlock everything</p>
            </div>
          } @else {
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            </div>
          }
        </div>
      }

      <!-- Pricing cards -->
      @if (loadingPlans()) {
        <div class="grid md:grid-cols-2 gap-6">
          @for (i of [1,2]; track i) { <div class="skeleton h-96 rounded-2xl"></div> }
        </div>
      } @else {
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          @for (plan of plans(); track plan.id) {
            <div [class]="plan.type === 'PRO' ? 'ring-2 ring-brand-500 shadow-glow' : ''"
                 class="card p-8 space-y-6 relative flex flex-col">
              @if (plan.type === 'PRO') {
                <div class="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span class="bg-gradient-to-r from-brand-500 to-purple-600 text-white text-xs font-bold px-4 py-1.5 rounded-full">MOST POPULAR</span>
                </div>
              }

              <div>
                <h3 class="text-xl font-bold text-slate-900">{{ plan.name }}</h3>
                @if (plan.description) { <p class="text-slate-500 text-sm mt-1">{{ plan.description }}</p> }
              </div>

              <div class="flex items-end gap-1">
                <span class="text-4xl font-black text-slate-900">\${{ plan.price }}</span>
                <span class="text-slate-400 mb-1">/month</span>
              </div>

              <ul class="space-y-3 flex-1">
                @for (f of plan.features; track f) {
                  <li class="flex items-center gap-3 text-sm text-slate-600">
                    <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                    {{ f }}
                  </li>
                }
              </ul>

              <button (click)="selectPlan(plan)"
                      [disabled]="isCurrentPlan(plan) || checkingOut()"
                      [class]="plan.type === 'PRO' ? 'btn-primary' : 'btn-secondary'"
                      class="w-full justify-center py-3">
                @if (checkingOut() && selectedPlanId() === plan.id) {
                  <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                }
                {{ isCurrentPlan(plan) ? '✓ Current Plan' : plan.price === 0 ? 'Get Started' : 'Subscribe Now' }}
              </button>
            </div>
          }
        </div>
      }

      <!-- Payment history -->
      <div class="card p-6 space-y-4">
        <h2 class="font-semibold text-slate-800">Payment History</h2>
        @if (history().length === 0) {
          <p class="text-slate-400 text-sm text-center py-4">No payments yet</p>
        } @else {
          <div class="space-y-2">
            @for (p of history(); track p.id) {
              <div class="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50">
                <div class="w-9 h-9 rounded-lg flex items-center justify-center" [class]="p.status === 'COMPLETED' ? 'bg-emerald-100' : 'bg-slate-100'">
                  <svg class="w-4 h-4" [class]="p.status === 'COMPLETED' ? 'text-emerald-600' : 'text-slate-400'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-700">{{ p.description || 'Payment' }}</p>
                  <p class="text-xs text-slate-400">{{ p.createdAt | date:'medium' }} · {{ p.method }}</p>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-slate-900">\${{ p.amount }}</p>
                  <span [class]="p.status === 'COMPLETED' ? 'badge-green' : 'badge-slate'">{{ p.status }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class PaymentsComponent implements OnInit {
  plans        = signal<any[]>([]);
  myPlan       = signal<any>(null);
  history      = signal<any[]>([]);
  loadingPlans = signal(true);
  checkingOut  = signal(false);
  selectedPlanId = signal<string | null>(null);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any[]>('/subscriptions/plans').subscribe({ next: r => { this.plans.set(r.data as any[]); this.loadingPlans.set(false); } });
    this.api.get<any>('/subscriptions/my-plan').subscribe({ next: r => this.myPlan.set(r.data) });
    this.api.get<any[]>('/payments/history').subscribe({ next: r => this.history.set(r.data as any[]) });
  }

  isCurrentPlan(plan: any) {
    return this.myPlan()?.plan?.id === plan.id && this.myPlan()?.status === 'ACTIVE';
  }

  selectPlan(plan: any) {
    if (plan.price === 0) return;
    this.selectedPlanId.set(plan.id);
    this.checkingOut.set(true);
    this.api.post<any>('/payments/stripe/create-session', { planId: plan.id }).subscribe({
      next: (res) => {
        this.checkingOut.set(false);
        if (res.data?.url) window.location.href = res.data.url;
      },
      error: (err) => {
        this.checkingOut.set(false);
        alert(err?.error?.message || 'Checkout failed');
      },
    });
  }
}
