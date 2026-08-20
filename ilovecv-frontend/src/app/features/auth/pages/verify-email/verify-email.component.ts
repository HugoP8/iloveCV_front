import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="text-center space-y-6">
      @if (loading()) {
        <div class="space-y-4">
          <svg class="w-12 h-12 animate-spin text-brand-400 mx-auto" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
          <p class="text-slate-300">Verifying your email...</p>
        </div>
      } @else if (success()) {
        <div class="space-y-4">
          <div class="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </div>
          <h2 class="text-2xl font-bold text-white">Email verified!</h2>
          <p class="text-slate-400">Your account is now fully active. Start creating your professional resume.</p>
          <a routerLink="/auth/login" class="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-500 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-600 hover:to-purple-700 transition-all">
            Go to dashboard →
          </a>
        </div>
      } @else {
        <div class="space-y-4">
          <div class="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </div>
          <h2 class="text-2xl font-bold text-white">Verification failed</h2>
          <p class="text-slate-400">{{ error() }}</p>
          <a routerLink="/auth/login" class="inline-block text-brand-400 hover:text-brand-300 text-sm font-medium">Back to login</a>
        </div>
      }
    </div>
  `,
})
export class VerifyEmailComponent implements OnInit {
  loading = signal(true);
  success = signal(false);
  error   = signal('');

  constructor(private auth: AuthService, private route: ActivatedRoute) {}

  ngOnInit() {
    const token = this.route.snapshot.queryParams['token'];
    if (!token) { this.loading.set(false); this.error.set('Invalid verification link'); return; }
    this.auth.verifyEmail(token).subscribe({
      next: () => { this.success.set(true); this.loading.set(false); },
      error: (err) => { this.error.set(err?.error?.message || 'Invalid or expired token'); this.loading.set(false); },
    });
  }
}
