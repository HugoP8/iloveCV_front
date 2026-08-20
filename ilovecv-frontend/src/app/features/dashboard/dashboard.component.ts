import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8 animate-fadeIn">

      <!-- Welcome header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Good morning, {{ firstName() }} 👋</h1>
          <p class="text-slate-500 mt-1">Here's your resume performance overview</p>
        </div>
        <div class="flex gap-3">
          <a routerLink="/ats-analyzer" class="btn-secondary">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
            Analyze CV
          </a>
          <a routerLink="/cv-builder" class="btn-primary">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            New Resume
          </a>
        </div>
      </div>

      <!-- Profile completeness alert -->
      @if (profileCompleteness() < 80) {
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-4">
          <div class="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div class="flex-1">
            <p class="font-semibold text-amber-800 text-sm">Your profile is {{ profileCompleteness() }}% complete</p>
            <p class="text-amber-700 text-sm mt-0.5">A complete profile generates better CVs and ATS scores.</p>
          </div>
          <a routerLink="/profile" class="btn-sm bg-amber-500 text-white hover:bg-amber-600 flex-shrink-0">Complete profile</a>
        </div>
      }

      <!-- Stats cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card p-6 space-y-3">
          <div class="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-slate-900">{{ stats().resumes }}</p>
            <p class="text-slate-500 text-sm">Resumes</p>
          </div>
        </div>

        <div class="card p-6 space-y-3">
          <div class="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-slate-900">{{ stats().analyses }}</p>
            <p class="text-slate-500 text-sm">ATS Analyses</p>
          </div>
        </div>

        <div class="card p-6 space-y-3">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center"
               [class]="scoreBg()">
            <svg class="w-5 h-5" [class]="scoreIcon()" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold" [class]="scoreText()">{{ stats().avgScore }}<span class="text-sm font-normal text-slate-400">/100</span></p>
            <p class="text-slate-500 text-sm">Avg ATS Score</p>
          </div>
        </div>

        <div class="card p-6 space-y-3">
          <div class="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          </div>
          <div>
            <p class="text-2xl font-bold text-slate-900">{{ stats().coverLetters }}</p>
            <p class="text-slate-500 text-sm">Cover Letters</p>
          </div>
        </div>
      </div>

      <!-- Main grid -->
      <div class="grid lg:grid-cols-3 gap-6">

        <!-- Recent resumes -->
        <div class="lg:col-span-2 card p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-semibold text-slate-900">Your Resumes</h2>
            <a routerLink="/cv-builder" class="text-brand-600 hover:text-brand-700 text-sm font-medium">New resume →</a>
          </div>

          @if (loading()) {
            <div class="space-y-3">
              @for (i of [1,2,3]; track i) {
                <div class="skeleton h-16 rounded-xl"></div>
              }
            </div>
          } @else if (resumes().length === 0) {
            <div class="text-center py-12">
              <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <p class="text-slate-500 font-medium">No resumes yet</p>
              <p class="text-slate-400 text-sm mt-1">Create your first professional resume in minutes</p>
              <a routerLink="/cv-builder" class="btn-primary mt-4 inline-flex">Create Resume</a>
            </div>
          } @else {
            <div class="space-y-3">
              @for (resume of resumes(); track resume.id) {
                <div class="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div class="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg class="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-medium text-slate-900 truncate">{{ resume.title }}</p>
                    <p class="text-slate-400 text-xs mt-0.5">Updated {{ resume.updatedAt | date:'shortDate' }}</p>
                  </div>
                  @if (resume.atsScore) {
                    <div [class]="atsScoreBadge(resume.atsScore)" class="badge flex-shrink-0">
                      {{ resume.atsScore }}%
                    </div>
                  }
                  <a [routerLink]="['/cv-builder', resume.id]"
                     class="btn-sm btn-ghost opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    Edit
                  </a>
                </div>
              }
            </div>
          }
        </div>

        <!-- Right column -->
        <div class="space-y-6">

          <!-- Plan card -->
          <div class="card p-6 space-y-4">
            <h2 class="font-semibold text-slate-900">Current Plan</h2>
            <div class="bg-gradient-brand-soft rounded-xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <span class="font-bold text-brand-700 text-lg">{{ plan()?.name || 'Free' }}</span>
                @if (plan()?.name !== 'Pro') {
                  <span class="badge-purple">Upgrade available</span>
                }
              </div>
              @if (plan()?.endDate) {
                <p class="text-slate-500 text-xs">Renews {{ plan()?.endDate | date:'mediumDate' }}</p>
              }
            </div>
            @if (plan()?.name !== 'Pro') {
              <a routerLink="/payments" class="btn-primary w-full justify-center">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                Upgrade to Pro
              </a>
            }
          </div>

          <!-- Quick actions -->
          <div class="card p-6 space-y-3">
            <h2 class="font-semibold text-slate-900">Quick Actions</h2>
            <div class="space-y-2">
              <a routerLink="/ats-analyzer" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <div class="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-700">ATS Analyzer</p>
                  <p class="text-xs text-slate-400">Score vs job offer</p>
                </div>
                <svg class="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </a>

              <a routerLink="/cover-letters" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <div class="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-700">Cover Letter</p>
                  <p class="text-xs text-slate-400">Generate with AI</p>
                </div>
                <svg class="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </a>

              <a routerLink="/templates" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <div class="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/></svg>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-700">Browse Templates</p>
                  <p class="text-xs text-slate-400">Professional designs</p>
                </div>
                <svg class="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  resumes  = signal<any[]>([]);
  plan     = signal<any>(null);
  loading  = signal(true);
  stats    = signal({ resumes: 0, analyses: 0, avgScore: 0, coverLetters: 0 });

  firstName = () => this.auth.user()?.profile?.firstName || 'there';
  profileCompleteness = () => this.auth.user()?.profile?.completeness || 0;

  scoreBg   = () => { const s = this.stats().avgScore; return s >= 70 ? 'bg-emerald-100' : s >= 40 ? 'bg-amber-100' : 'bg-red-100'; };
  scoreIcon = () => { const s = this.stats().avgScore; return s >= 70 ? 'text-emerald-600' : s >= 40 ? 'text-amber-600' : 'text-red-600'; };
  scoreText = () => { const s = this.stats().avgScore; return s >= 70 ? 'text-emerald-600' : s >= 40 ? 'text-amber-600' : 'text-red-600'; };
  atsScoreBadge = (score: number) => score >= 70 ? 'badge-green' : score >= 40 ? 'badge-yellow' : 'badge-red';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    // Load resumes
    this.api.get<any[]>('/resumes').subscribe({
      next: (res) => {
        const items = res.data as any;
        this.resumes.set(items?.items || items || []);
        this.stats.update(s => ({ ...s, resumes: this.resumes().length }));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    // Load plan
    this.api.get<any>('/subscriptions/my-plan').subscribe({
      next: (res) => this.plan.set(res.data),
    });

    // Load ATS history for stats
    this.api.get<any>('/ats/history', { page: 1, limit: 100 }).subscribe({
      next: (res) => {
        const d = res.data as any;
        const items = d?.items || [];
        const avgScore = items.length ? Math.round(items.reduce((sum: number, a: any) => sum + a.score, 0) / items.length) : 0;
        this.stats.update(s => ({ ...s, analyses: d?.total || 0, avgScore }));
      },
    });

    // Cover letters
    this.api.get<any[]>('/cover-letters').subscribe({
      next: (res) => this.stats.update(s => ({ ...s, coverLetters: (res.data as any[])?.length || 0 })),
    });
  }
}
