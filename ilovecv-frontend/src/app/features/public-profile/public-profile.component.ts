import { Component, OnInit, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-public-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loading()) {
      <div class="min-h-screen flex items-center justify-center">
        <svg class="w-10 h-10 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
      </div>
    } @else if (error()) {
      <div class="min-h-screen flex items-center justify-center">
        <div class="text-center space-y-3">
          <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto">
            <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
          </div>
          <h2 class="text-xl font-bold text-slate-700">Profile not found</h2>
          <p class="text-slate-400">This profile doesn't exist or is not public</p>
        </div>
      </div>
    } @else if (data()) {
      <div class="min-h-screen bg-gradient-to-br from-slate-50 to-brand-50/30">
        <!-- Header -->
        <div class="bg-white border-b border-slate-100">
          <div class="max-w-3xl mx-auto px-6 py-8">
            <div class="flex items-start gap-6">
              <div class="w-20 h-20 bg-gradient-to-br from-brand-400 to-purple-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                {{ data().profile?.firstName?.[0] }}
              </div>
              <div class="flex-1">
                <h1 class="text-2xl font-bold text-slate-900">{{ data().profile?.firstName }} {{ data().profile?.lastName }}</h1>
                @if (data().profile?.jobTitle) {
                  <p class="text-brand-600 font-medium mt-0.5">{{ data().profile.jobTitle }}</p>
                }
                @if (data().profile?.location || data().profile?.city) {
                  <p class="text-slate-400 text-sm mt-1 flex items-center gap-1">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    {{ data().profile.city }}{{ data().profile.city && data().profile.country ? ', ' : '' }}{{ data().profile.country }}
                  </p>
                }
                @if (data().customBio || data().profile?.bio) {
                  <p class="text-slate-600 mt-3 leading-relaxed">{{ data().customBio || data().profile.bio }}</p>
                }
                <div class="flex gap-3 mt-4">
                  @if (data().profile?.linkedinUrl) {
                    <a [href]="'https://' + data().profile.linkedinUrl" target="_blank" class="btn-secondary btn-sm">LinkedIn</a>
                  }
                  @if (data().profile?.githubUrl) {
                    <a [href]="'https://' + data().profile.githubUrl" target="_blank" class="btn-secondary btn-sm">GitHub</a>
                  }
                  @if (data().profile?.portfolioUrl) {
                    <a [href]="'https://' + data().profile.portfolioUrl" target="_blank" class="btn-primary btn-sm">Portfolio</a>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="max-w-3xl mx-auto px-6 py-8 space-y-8">

          <!-- Skills -->
          @if (data().profile?.skills?.length) {
            <section class="space-y-4">
              <h2 class="font-bold text-slate-800 text-lg flex items-center gap-2">⚡ Skills</h2>
              <div class="flex flex-wrap gap-2">
                @for (s of data().profile.skills; track s.id) {
                  <span class="px-3 py-1.5 bg-white border border-brand-200 text-brand-700 rounded-xl text-sm font-medium shadow-sm">{{ s.name }}</span>
                }
              </div>
            </section>
          }

          <!-- Experience -->
          @if (data().profile?.experiences?.length) {
            <section class="space-y-4">
              <h2 class="font-bold text-slate-800 text-lg flex items-center gap-2">💼 Experience</h2>
              <div class="space-y-4">
                @for (exp of data().profile.experiences; track exp.id) {
                  <div class="card p-5 space-y-2">
                    <div class="flex items-start justify-between">
                      <div>
                        <h3 class="font-semibold text-slate-800">{{ exp.position }}</h3>
                        <p class="text-brand-600 text-sm">{{ exp.company }}</p>
                      </div>
                      <p class="text-slate-400 text-xs text-right">{{ exp.startDate | date:'MMM y' }} — {{ exp.isCurrent ? 'Present' : (exp.endDate | date:'MMM y') }}</p>
                    </div>
                    @if (exp.description) { <p class="text-slate-600 text-sm leading-relaxed">{{ exp.description }}</p> }
                  </div>
                }
              </div>
            </section>
          }

          <!-- Education -->
          @if (data().profile?.education?.length) {
            <section class="space-y-4">
              <h2 class="font-bold text-slate-800 text-lg flex items-center gap-2">🎓 Education</h2>
              <div class="space-y-3">
                @for (edu of data().profile.education; track edu.id) {
                  <div class="card p-5 flex items-start justify-between">
                    <div>
                      <h3 class="font-semibold text-slate-800">{{ edu.degree }}</h3>
                      <p class="text-brand-600 text-sm">{{ edu.institution }}</p>
                      @if (edu.field) { <p class="text-slate-500 text-xs">{{ edu.field }}</p> }
                    </div>
                    <p class="text-slate-400 text-xs">{{ edu.startDate | date:'y' }}</p>
                  </div>
                }
              </div>
            </section>
          }

          <!-- Footer -->
          <div class="text-center pt-8 border-t border-slate-100">
            <p class="text-slate-400 text-sm">Created with <a href="/" class="text-brand-500 font-medium hover:underline">iLoveCV</a></p>
          </div>
        </div>
      </div>
    }
  `,
})
export class PublicProfileComponent implements OnInit {
  @Input() username!: string;

  data    = signal<any>(null);
  loading = signal(true);
  error   = signal('');

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any>(`/public-profile/${this.username}`).subscribe({
      next: (res) => { this.data.set(res.data); this.loading.set(false); },
      error: (err) => { this.error.set(err?.error?.message || 'Not found'); this.loading.set(false); },
    });
  }
}
