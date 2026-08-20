import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

function passwordMatch(ctrl: AbstractControl) {
  const p = ctrl.get('password')?.value;
  const c = ctrl.get('confirm')?.value;
  return p === c ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-white">Create your account</h2>
        <p class="text-slate-400 mt-1">Start optimizing your resume for free</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5">First name</label>
            <input type="text" formControlName="firstName"
                   class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                   placeholder="John" />
            @if (f['firstName'].touched && f['firstName'].errors?.['minlength']) {
              <p class="text-red-400 text-xs mt-1">Min 2 characters</p>
            }
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5">Last name</label>
            <input type="text" formControlName="lastName"
                   class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                   placeholder="Doe" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
          <input type="email" formControlName="email"
                 class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                 placeholder="you@example.com" />
          @if (f['email'].touched && f['email'].invalid) {
            <p class="text-red-400 text-xs mt-1">Valid email required</p>
          }
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
          <input type="password" formControlName="password"
                 class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
                 placeholder="Min 8 chars, uppercase & number" />
          @if (f['password'].touched && f['password'].errors?.['minlength']) {
            <p class="text-red-400 text-xs mt-1">Minimum 8 characters</p>
          }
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

        @if (success()) {
          <div class="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
            <p class="text-emerald-400 text-sm">{{ success() }}</p>
          </div>
        }

        <button type="submit" [disabled]="form.invalid || loading()"
                class="w-full py-3 px-6 bg-gradient-to-r from-brand-500 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-2">
          @if (loading()) {
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
          }
          {{ loading() ? 'Creating account...' : 'Create free account' }}
        </button>

        <p class="text-center text-slate-500 text-xs">
          By registering you agree to our <a href="#" class="text-brand-400 hover:underline">Terms of Service</a> and <a href="#" class="text-brand-400 hover:underline">Privacy Policy</a>
        </p>
      </form>

      <p class="text-center text-slate-400 text-sm">
        Already have an account?
        <a routerLink="/auth/login" class="text-brand-400 hover:text-brand-300 font-medium ml-1">Sign in</a>
      </p>
    </div>
  `,
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName:  ['', [Validators.required, Validators.minLength(2)]],
    email:     ['', [Validators.required, Validators.email]],
    password:  ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)]],
    confirm:   ['', Validators.required],
  }, { validators: passwordMatch });

  get f() { return this.form.controls; }

  loading = signal(false);
  error   = signal('');
  success = signal('');

  constructor() {}

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { firstName, lastName, email, password } = this.form.getRawValue();

    this.auth.register({ firstName, lastName, email, password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err?.error?.message || 'Registration failed');
        this.loading.set(false);
      },
    });
  }
}
