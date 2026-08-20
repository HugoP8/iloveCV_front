import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

function passwordMatch(ctrl: AbstractControl) {
  return ctrl.get('password')?.value === ctrl.get('confirm')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-white">Set new password</h2>
        <p class="text-slate-400 mt-1">Choose a strong password for your account</p>
      </div>

      @if (!done()) {
        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5">New password</label>
            <input type="password" formControlName="password"
                   class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                   placeholder="Min 8 chars, uppercase & number" />
            @if (f['password'].touched && f['password'].errors?.['pattern']) {
              <p class="text-red-400 text-xs mt-1">Must include uppercase, lowercase and number</p>
            }
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5">Confirm password</label>
            <input type="password" formControlName="confirm"
                   class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                   placeholder="••••••••" />
            @if (form.errors?.['mismatch'] && f['confirm'].touched) {
              <p class="text-red-400 text-xs mt-1">Passwords don't match</p>
            }
          </div>

          @if (error()) {
            <div class="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <p class="text-red-400 text-sm">{{ error() }}</p>
            </div>
          }

          <button type="submit" [disabled]="form.invalid || loading()"
                  class="w-full py-3 bg-gradient-to-r from-brand-500 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
            @if (loading()) { <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> }
            {{ loading() ? 'Resetting...' : 'Reset password' }}
          </button>
        </form>
      } @else {
        <div class="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center space-y-3">
          <div class="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </div>
          <h3 class="text-white font-semibold">Password reset!</h3>
          <p class="text-slate-400 text-sm">Your password has been updated successfully.</p>
          <a routerLink="/auth/login" class="inline-block mt-2 text-brand-400 hover:text-brand-300 text-sm font-medium">Sign in now →</a>
        </div>
      }
    </div>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private auth  = inject(AuthService);
  private route = inject(ActivatedRoute);

  form    = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)]],
    confirm:  ['', Validators.required],
  }, { validators: passwordMatch });

  get f() { return this.form.controls; }

  token   = '';
  loading = signal(false);
  error   = signal('');
  done    = signal(false);

  constructor() {}

  ngOnInit() { this.token = this.route.snapshot.queryParams['token'] || ''; }

  submit() {
    if (this.form.invalid || !this.token) return;
    this.loading.set(true);
    this.auth.resetPassword(this.token, this.form.value.password!).subscribe({
      next: () => { this.done.set(true); this.loading.set(false); },
      error: (err) => { this.error.set(err?.error?.message || 'Failed to reset password'); this.loading.set(false); },
    });
  }
}
