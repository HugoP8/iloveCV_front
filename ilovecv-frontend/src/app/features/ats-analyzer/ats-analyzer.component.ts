import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-ats-analyzer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="space-y-8 animate-fadeIn">

      <div class="page-header">
        <h1 class="page-title">ATS Analyzer</h1>
        <p class="page-subtitle">Check how well your resume matches a job description</p>
      </div>

      <div class="grid lg:grid-cols-5 gap-6">

        <!-- Input form — left -->
        <div class="lg:col-span-2 space-y-5">

          <div class="card p-6 space-y-4">
            <h2 class="font-semibold text-slate-800 text-sm uppercase tracking-wide">Paste Your Resume</h2>
            <textarea [formControl]="form.controls.resumeText" rows="10"
                      class="input resize-none text-xs leading-relaxed font-mono"
                      placeholder="Paste the full text of your resume here...&#10;&#10;Include all sections: experience, skills, education, certifications..."></textarea>
            @if (form.controls.resumeText.touched && form.controls.resumeText.invalid) {
              <p class="error-msg">Minimum 100 characters required</p>
            }
          </div>

          <div class="card p-6 space-y-4">
            <h2 class="font-semibold text-slate-800 text-sm uppercase tracking-wide">Job Description</h2>
            <input type="text" [formControl]="form.controls.jobTitle"
                   class="input" placeholder="Job title (e.g. Frontend Developer)" />
            <textarea [formControl]="form.controls.jobDescription" rows="8"
                      class="input resize-none text-xs leading-relaxed"
                      placeholder="Paste the complete job description here...&#10;&#10;Include requirements, responsibilities, skills needed..."></textarea>
            @if (form.controls.jobDescription.touched && form.controls.jobDescription.invalid) {
              <p class="error-msg">Minimum 50 characters required</p>
            }
          </div>

          <button (click)="analyze()" [disabled]="form.invalid || analyzing()"
                  class="btn-primary w-full justify-center py-3 text-base">
            @if (analyzing()) {
              <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              Analyzing...
            } @else {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              Analyze ATS Score
            }
          </button>

          @if (error()) {
            <div class="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">{{ error() }}</div>
          }
        </div>

        <!-- Results — right -->
        <div class="lg:col-span-3 space-y-5">

          @if (!result() && !analyzing()) {
            <!-- Placeholder -->
            <div class="card p-12 text-center space-y-4">
              <div class="w-20 h-20 bg-gradient-to-br from-brand-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto">
                <svg class="w-10 h-10 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
              </div>
              <h3 class="font-semibold text-slate-700 text-lg">Your ATS Score will appear here</h3>
              <p class="text-slate-400 max-w-sm mx-auto">Paste your resume and a job description, then click "Analyze" to see how well you match.</p>
              <div class="flex items-center justify-center gap-6 pt-4">
                <div class="text-center"><div class="text-2xl font-bold text-emerald-500">70–100</div><div class="text-slate-400 text-xs mt-1">High match ✓</div></div>
                <div class="text-center"><div class="text-2xl font-bold text-amber-500">40–69</div><div class="text-slate-400 text-xs mt-1">Medium match ⚠</div></div>
                <div class="text-center"><div class="text-2xl font-bold text-red-500">0–39</div><div class="text-slate-400 text-xs mt-1">Low match ✗</div></div>
              </div>
            </div>
          }

          @if (analyzing()) {
            <div class="card p-12 text-center space-y-4">
              <div class="w-16 h-16 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin mx-auto"></div>
              <p class="font-semibold text-slate-700">Analyzing your resume...</p>
              <p class="text-slate-400 text-sm">Comparing keywords, structure and relevance</p>
            </div>
          }

          @if (result() && !analyzing()) {
            <!-- Score card -->
            <div class="card p-6">
              <div class="flex items-center gap-6">
                <!-- Circle score -->
                <div class="relative w-28 h-28 flex-shrink-0">
                  <svg class="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" stroke-width="8"/>
                    <circle cx="50" cy="50" r="42" fill="none"
                            [attr.stroke]="scoreColor()"
                            stroke-width="8"
                            stroke-linecap="round"
                            [attr.stroke-dasharray]="264"
                            [attr.stroke-dashoffset]="264 - (264 * result()!.score / 100)"/>
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center">
                    <span class="text-2xl font-bold" [style.color]="scoreColor()">{{ result()!.score }}</span>
                    <span class="text-xs text-slate-400 -mt-0.5">/ 100</span>
                  </div>
                </div>

                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-xl font-bold text-slate-900">{{ scoreLevelLabel() }}</span>
                    <span [class]="scoreBadgeClass()">{{ result()!.scoreLevel }}</span>
                  </div>
                  @if (result()!.jobTitle) {
                    <p class="text-slate-500 text-sm">for <strong>{{ result()!.jobTitle }}</strong></p>
                  }
                  <div class="flex gap-4 mt-3 text-sm">
                    <div class="text-center">
                      <div class="font-bold text-emerald-600">{{ result()!.matchedKeywords.length }}</div>
                      <div class="text-slate-400 text-xs">Matched</div>
                    </div>
                    <div class="text-center">
                      <div class="font-bold text-red-500">{{ result()!.missingKeywords.length }}</div>
                      <div class="text-slate-400 text-xs">Missing</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Keywords grid -->
            <div class="grid sm:grid-cols-2 gap-4">
              <!-- Matched -->
              <div class="card p-5 space-y-3">
                <h3 class="font-semibold text-emerald-700 flex items-center gap-2 text-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                  Keywords Found ({{ result()!.matchedKeywords.length }})
                </h3>
                <div class="flex flex-wrap gap-1.5">
                  @for (kw of result()!.matchedKeywords.slice(0,20); track kw) {
                    <span class="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium border border-emerald-100">{{ kw }}</span>
                  }
                </div>
              </div>

              <!-- Missing -->
              <div class="card p-5 space-y-3">
                <h3 class="font-semibold text-red-600 flex items-center gap-2 text-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                  Keywords Missing ({{ result()!.missingKeywords.length }})
                </h3>
                <div class="flex flex-wrap gap-1.5">
                  @for (kw of result()!.missingKeywords.slice(0,20); track kw) {
                    <span class="px-2.5 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium border border-red-100">{{ kw }}</span>
                  }
                </div>
              </div>
            </div>

            <!-- Strengths & Improvements -->
            <div class="grid sm:grid-cols-2 gap-4">
              <div class="card p-5 space-y-3">
                <h3 class="font-semibold text-slate-800 text-sm">💪 Strengths</h3>
                <ul class="space-y-2">
                  @for (s of result()!.strengths; track s) {
                    <li class="flex items-start gap-2 text-sm text-slate-600">
                      <svg class="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                      {{ s }}
                    </li>
                  }
                </ul>
              </div>
              <div class="card p-5 space-y-3">
                <h3 class="font-semibold text-slate-800 text-sm">🎯 Improvements</h3>
                <ul class="space-y-2">
                  @for (i of result()!.improvements; track i) {
                    <li class="flex items-start gap-2 text-sm text-slate-600">
                      <svg class="w-4 h-4 text-brand-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                      {{ i }}
                    </li>
                  }
                </ul>
              </div>
            </div>

            <!-- Suggestions -->
            @if (result()!.suggestions?.length) {
              <div class="card p-6 space-y-4">
                <h3 class="font-semibold text-slate-800">📋 Action Plan</h3>
                <div class="space-y-3">
                  @for (sug of result()!.suggestions; track sug.keyword) {
                    <div class="flex items-start gap-3 p-3 bg-brand-50 rounded-xl border border-brand-100">
                      <span class="badge-purple flex-shrink-0 mt-0.5">{{ sug.priority }}</span>
                      <p class="text-sm text-slate-700">{{ sug.suggestion }}</p>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- History button -->
            <div class="text-center">
              <button (click)="showHistory.set(!showHistory())" class="btn-ghost text-sm">
                {{ showHistory() ? 'Hide' : 'Show' }} Analysis History
              </button>
            </div>
          }

          <!-- History -->
          @if (showHistory()) {
            <div class="card p-6 space-y-4">
              <h3 class="font-semibold text-slate-800">Analysis History</h3>
              @if (historyLoading()) {
                <div class="space-y-2">@for (i of [1,2,3]; track i) { <div class="skeleton h-12 rounded-xl"></div> }</div>
              } @else if (history().length === 0) {
                <p class="text-slate-400 text-sm text-center py-4">No previous analyses</p>
              } @else {
                <div class="space-y-2">
                  @for (a of history(); track a.id) {
                    <div class="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer" (click)="loadAnalysis(a)">
                      <div class="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
                           [class]="a.score >= 70 ? 'bg-emerald-100 text-emerald-700' : a.score >= 40 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'">
                        {{ a.score }}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-slate-700 truncate">{{ a.jobTitle || 'Job Analysis' }}</p>
                        <p class="text-xs text-slate-400">{{ a.createdAt | date:'medium' }}</p>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class AtsAnalyzerComponent implements OnInit {
  private fb  = inject(FormBuilder);
  private api = inject(ApiService);

  form = this.fb.nonNullable.group({
    resumeText:     ['', [Validators.required, Validators.minLength(100)]],
    jobDescription: ['', [Validators.required, Validators.minLength(50)]],
    jobTitle:       [''],
  });

  analyzing    = signal(false);
  result       = signal<any>(null);
  error        = signal('');
  history      = signal<any[]>([]);
  historyLoading = signal(false);
  showHistory  = signal(false);

  scoreColor = computed(() => {
    const s = this.result()?.score ?? 0;
    return s >= 70 ? '#10b981' : s >= 40 ? '#f59e0b' : '#ef4444';
  });

  scoreLevelLabel = computed(() => {
    const l = this.result()?.scoreLevel;
    return l === 'HIGH' ? 'Strong Match' : l === 'MEDIUM' ? 'Partial Match' : 'Weak Match';
  });

  scoreBadgeClass = computed(() => {
    const l = this.result()?.scoreLevel;
    return l === 'HIGH' ? 'badge-green' : l === 'MEDIUM' ? 'badge-yellow' : 'badge-red';
  });

  constructor() {}

  ngOnInit() { this.loadHistory(); }

  analyze() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.analyzing.set(true);
    this.error.set('');
    this.api.post<any>('/ats/analyze', this.form.getRawValue()).subscribe({
      next: (res) => { this.result.set(res.data); this.analyzing.set(false); this.loadHistory(); },
      error: (err) => { this.error.set(err?.error?.message || 'Analysis failed'); this.analyzing.set(false); },
    });
  }

  loadHistory() {
    this.historyLoading.set(true);
    this.api.get<any>('/ats/history', { limit: 10 }).subscribe({
      next: (res) => { this.history.set((res.data as any)?.items || []); this.historyLoading.set(false); },
      error: () => this.historyLoading.set(false),
    });
  }

  loadAnalysis(a: any) { this.result.set(a); }
}
