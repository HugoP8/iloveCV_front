import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <a routerLink="/auth/login" class="inline-flex items-center gap-2 text-slate-400 hover:text-slate-300 text-sm mb-4 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
          Back to login
        </a>
        <h2 class="text-2xl font-bold text-white">Reset password</h2>
        <p class="text-slate-400 mt-1">Enter your email to receive a reset link</p>
      </div>

      @if (!sent()) {
        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
            <input type="email" formControlName="email"
                   class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                   placeholder="you@example.com" />
          </div>
          <button type="submit" [disabled]="form.invalid || loading()"
                  class="w-full py-3 px-6 bg-gradient-to-r from-brand-500 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
            @if (loading()) { <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> }
            {{ loading() ? 'Sending...' : 'Send reset link' }}
          </button>
        </form>
      } @else {
        <div class="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center space-y-3">
          <div class="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          </div>
          <h3 class="text-white font-semibold">Check your email!</h3>
          <p class="text-slate-400 text-sm">If an account exists for {{ form.value.email }}, you'll receive a reset link shortly.</p>
          <a routerLink="/auth/login" class="inline-block mt-2 text-brand-400 hover:text-brand-300 text-sm font-medium">Back to login →</a>
        </div>
      }
    </div>
  `,
})
export class ForgotPasswordComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);

  form    = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  loading = signal(false);
  sent    = signal(false);

  constructor() {}

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.forgotPassword(this.form.value.email!).subscribe({
      next: () => { this.sent.set(true); this.loading.set(false); },
      error: () => { this.sent.set(true); this.loading.set(false); },
    });
  }
}
