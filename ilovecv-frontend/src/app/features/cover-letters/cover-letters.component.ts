import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-cover-letters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <div class="page-header">
        <h1 class="page-title">Cover Letters</h1>
        <p class="page-subtitle">Generate personalized cover letters with AI in seconds</p>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">

        <!-- Generator form -->
        <div class="card p-6 space-y-5">
          <h2 class="font-semibold text-slate-800 flex items-center gap-2">
            <span class="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center text-sm">✨</span>
            Generate Cover Letter
          </h2>

          <form [formGroup]="form" (ngSubmit)="generate()" class="space-y-4">
            <div>
              <label class="label">Job Title *</label>
              <input type="text" formControlName="jobTitle" class="input" placeholder="e.g. Frontend Developer at Google" />
            </div>
            <div>
              <label class="label">Company (optional)</label>
              <input type="text" formControlName="company" class="input" placeholder="Google, Amazon, Startup..." />
            </div>
            <div>
              <label class="label">Job Description (optional)</label>
              <textarea formControlName="jobDescription" rows="4" class="input resize-none text-xs" placeholder="Paste the job description to get a more tailored letter..."></textarea>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label">Tone</label>
                <select formControlName="tone" class="input">
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="confident">Confident</option>
                </select>
              </div>
              <div>
                <label class="label">Language</label>
                <select formControlName="language" class="input">
                  <option value="es">Spanish</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            @if (error()) {
              <div class="bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">{{ error() }}</div>
            }

            <button type="submit" [disabled]="form.invalid || generating()"
                    class="btn-primary w-full justify-center py-3">
              @if (generating()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                Generating...
              } @else {
                ✨ Generate with AI
              }
            </button>
          </form>
        </div>

        <!-- Result / preview -->
        <div class="space-y-5">
          @if (currentLetter()) {
            <div class="card p-6 space-y-4 animate-slideUp">
              <div class="flex items-center justify-between">
                <h3 class="font-semibold text-slate-800">{{ currentLetter().jobTitle }}</h3>
                <div class="flex gap-2">
                  <button (click)="copyLetter()" class="btn-secondary btn-sm">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                    Copy
                  </button>
                </div>
              </div>
              <div class="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line max-h-80 overflow-auto scrollbar-thin font-mono">{{ currentLetter().content }}</div>
            </div>
          } @else {
            <div class="card p-12 text-center space-y-3">
              <div class="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto">
                <svg class="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
              </div>
              <p class="text-slate-500 font-medium">Your cover letter will appear here</p>
              <p class="text-slate-400 text-sm">Fill in the job details and click generate</p>
            </div>
          }

          <!-- Previous letters -->
          @if (letters().length > 0) {
            <div class="card p-5 space-y-3">
              <h3 class="font-semibold text-slate-800 text-sm">Previous Letters</h3>
              <div class="space-y-2 max-h-60 overflow-auto scrollbar-thin">
                @for (l of letters(); track l.id) {
                  <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer group" (click)="currentLetter.set(l)">
                    <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-slate-700 truncate">{{ l.jobTitle }}</p>
                      <p class="text-xs text-slate-400">{{ l.createdAt | date:'shortDate' }}</p>
                    </div>
                    <button (click)="deleteLetter($event, l.id)" class="btn-icon text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class CoverLettersComponent implements OnInit {
  private fb  = inject(FormBuilder);
  private api = inject(ApiService);

  form = this.fb.nonNullable.group({
    jobTitle:       ['', Validators.required],
    company:        [''],
    jobDescription: [''],
    tone:           ['professional'],
    language:       ['es'],
  });

  letters       = signal<any[]>([]);
  currentLetter = signal<any>(null);
  generating    = signal(false);
  error         = signal('');

  constructor() {}

  ngOnInit() { this.loadLetters(); }

  generate() {
    if (this.form.invalid) return;
    this.generating.set(true);
    this.error.set('');
    this.api.post<any>('/cover-letters/generate', this.form.getRawValue()).subscribe({
      next: (res) => {
        this.currentLetter.set(res.data);
        this.generating.set(false);
        this.loadLetters();
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Generation failed');
        this.generating.set(false);
      },
    });
  }

  loadLetters() {
    this.api.get<any[]>('/cover-letters').subscribe({
      next: (res) => this.letters.set(res.data as any[]),
    });
  }

  copyLetter() {
    if (this.currentLetter()) {
      navigator.clipboard.writeText(this.currentLetter().content);
    }
  }

  deleteLetter(e: Event, id: string) {
    e.stopPropagation();
    this.api.delete(`/cover-letters/${id}`).subscribe(() => {
      this.letters.update(l => l.filter(x => x.id !== id));
      if (this.currentLetter()?.id === id) this.currentLetter.set(null);
    });
  }
}
