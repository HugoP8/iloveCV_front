import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-[60vh] flex items-center justify-center animate-fadeIn">
      <div class="card p-12 text-center space-y-6 max-w-md w-full">
        <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <svg class="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div>
          <h2 class="text-2xl font-bold text-slate-900">Payment Successful! 🎉</h2>
          <p class="text-slate-500 mt-2">Your plan has been activated. Welcome to iLoveCV Pro!</p>
        </div>
        <div class="space-y-3">
          <a routerLink="/dashboard" class="btn-primary w-full justify-center py-3">Go to Dashboard</a>
          <a routerLink="/ats-analyzer" class="btn-secondary w-full justify-center py-3">Analyze my Resume</a>
        </div>
      </div>
    </div>
  `,
})
export class PaymentSuccessComponent {}
