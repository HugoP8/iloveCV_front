import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="page-title">My Profile</h1>
          <p class="page-subtitle">Keep your profile complete for better CV generation and ATS scores</p>
        </div>
        <button (click)="save()" [disabled]="saving()" class="btn-primary">
          @if (saving()) { <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> }
          {{ saving() ? 'Saving...' : 'Save Profile' }}
        </button>
      </div>

      <!-- Completeness bar -->
      @if (profile()) {
        <div class="card p-5 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-slate-700">Profile Completeness</span>
            <span class="text-sm font-bold" [class]="profile().completeness >= 80 ? 'text-emerald-600' : 'text-amber-600'">{{ profile().completeness }}%</span>
          </div>
          <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500"
                 [class]="profile().completeness >= 80 ? 'bg-emerald-500' : 'bg-amber-500'"
                 [style.width.%]="profile().completeness"></div>
          </div>
        </div>
      }

      @if (saved()) {
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3 text-emerald-700 text-sm animate-fadeIn">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          Profile saved successfully!
        </div>
      }

      <div class="grid lg:grid-cols-3 gap-6">

        <!-- Tabs sidebar -->
        <div class="card p-4 space-y-1 h-fit sticky top-6">
          @for (tab of tabs; track tab.id) {
            <button (click)="activeTab.set(tab.id)"
                    [class]="activeTab() === tab.id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'"
                    class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left">
              <span>{{ tab.icon }}</span> {{ tab.label }}
            </button>
          }
        </div>

        <!-- Content -->
        <div class="lg:col-span-2 space-y-5">

          <!-- Basic info -->
          @if (activeTab() === 'basic' && profile()) {
            <div class="card p-6 space-y-5 animate-fadeIn">
              <h2 class="font-semibold text-slate-800">Basic Information</h2>
              <div class="grid sm:grid-cols-2 gap-4">
                <div><label class="label">First Name</label><input type="text" [(ngModel)]="profile().firstName" class="input" /></div>
                <div><label class="label">Last Name</label><input type="text" [(ngModel)]="profile().lastName" class="input" /></div>
                <div><label class="label">Job Title</label><input type="text" [(ngModel)]="profile().jobTitle" class="input" placeholder="Software Engineer" /></div>
                <div><label class="label">Phone</label><input type="text" [(ngModel)]="profile().phone" class="input" placeholder="+1 234 567 890" /></div>
                <div><label class="label">City</label><input type="text" [(ngModel)]="profile().city" class="input" placeholder="New York" /></div>
                <div><label class="label">Country</label><input type="text" [(ngModel)]="profile().country" class="input" placeholder="United States" /></div>
                <div><label class="label">LinkedIn URL</label><input type="text" [(ngModel)]="profile().linkedinUrl" class="input" placeholder="linkedin.com/in/johndoe" /></div>
                <div><label class="label">GitHub URL</label><input type="text" [(ngModel)]="profile().githubUrl" class="input" placeholder="github.com/johndoe" /></div>
              </div>
              <div><label class="label">Bio / Summary</label><textarea [(ngModel)]="profile().bio" rows="4" class="input resize-none" placeholder="Write a compelling professional summary..."></textarea></div>
            </div>
          }

          <!-- Experience -->
          @if (activeTab() === 'experience') {
            <div class="space-y-4 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Work Experience</h2>
                <button (click)="addExperience()" class="btn-secondary btn-sm">+ Add</button>
              </div>
              @for (exp of experiences(); track exp.id ?? $index) {
                <div class="card p-5 space-y-4">
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div><label class="label">Company</label><input type="text" [(ngModel)]="exp.company" class="input" /></div>
                    <div><label class="label">Position</label><input type="text" [(ngModel)]="exp.position" class="input" /></div>
                    <div><label class="label">Start Date</label><input type="date" [(ngModel)]="exp.startDate" class="input" /></div>
                    <div><label class="label">End Date</label><input type="date" [(ngModel)]="exp.endDate" class="input" [disabled]="exp.isCurrent" /></div>
                  </div>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="exp.isCurrent" class="rounded text-brand-500" />
                    <span class="text-sm text-slate-600">Currently working here</span>
                  </label>
                  <div><label class="label">Description</label><textarea [(ngModel)]="exp.description" rows="3" class="input resize-none text-sm" placeholder="Key achievements and responsibilities..."></textarea></div>
                </div>
              }
              @if (!experiences().length) {
                <div class="card p-8 text-center text-slate-400 text-sm">No experience added yet</div>
              }
            </div>
          }

          <!-- Skills -->
          @if (activeTab() === 'skills') {
            <div class="card p-6 space-y-5 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Skills</h2>
                <button (click)="addSkill()" class="btn-secondary btn-sm">+ Add Skill</button>
              </div>
              <div class="flex flex-wrap gap-2">
                @for (skill of skills(); track skill.id ?? $index) {
                  <div class="flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 group">
                    <input type="text" [(ngModel)]="skill.name" class="bg-transparent text-sm text-brand-700 font-medium outline-none w-28" />
                    <select [(ngModel)]="skill.level" class="bg-transparent text-xs text-brand-500 outline-none">
                      <option [value]="1">Beginner</option><option [value]="2">Basic</option><option [value]="3">Intermediate</option><option [value]="4">Advanced</option><option [value]="5">Expert</option>
                    </select>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Languages -->
          @if (activeTab() === 'languages') {
            <div class="card p-6 space-y-5 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Languages</h2>
                <button (click)="addLanguage()" class="btn-secondary btn-sm">+ Add</button>
              </div>
              <div class="space-y-3">
                @for (lang of languages(); track lang.id ?? $index) {
                  <div class="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                    <input type="text" [(ngModel)]="lang.name" class="input flex-1 py-2" placeholder="English" />
                    <select [(ngModel)]="lang.level" class="input w-32 py-2">
                      <option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option><option>C2</option><option>Native</option>
                    </select>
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
export class ProfileComponent implements OnInit {
  tabs = [
    { id: 'basic',      icon: '👤', label: 'Basic Info' },
    { id: 'experience', icon: '💼', label: 'Experience' },
    { id: 'skills',     icon: '⚡', label: 'Skills' },
    { id: 'languages',  icon: '🌍', label: 'Languages' },
  ];

  activeTab   = signal('basic');
  profile     = signal<any>(null);
  experiences = signal<any[]>([]);
  skills      = signal<any[]>([]);
  languages   = signal<any[]>([]);
  saving      = signal(false);
  saved       = signal(false);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any>('/profiles/me').subscribe({
      next: (res) => {
        this.profile.set(res.data);
        this.experiences.set(res.data.experiences || []);
        this.skills.set(res.data.skills || []);
        this.languages.set(res.data.languages || []);
      },
    });
  }

  save() {
    this.saving.set(true);
    const p = this.profile();
    this.api.patch('/profiles/me', {
      firstName: p.firstName, lastName: p.lastName, jobTitle: p.jobTitle,
      phone: p.phone, city: p.city, country: p.country,
      linkedinUrl: p.linkedinUrl, githubUrl: p.githubUrl, bio: p.bio,
    }).subscribe({
      next: () => {
        // Save skills
        this.api.patch('/profiles/me/skills', { skills: this.skills().map(s => ({ name: s.name, level: s.level })) }).subscribe();
        this.api.patch('/profiles/me/languages', { languages: this.languages().map(l => ({ name: l.name, level: l.level })) }).subscribe();
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => this.saved.set(false), 3000);
      },
      error: () => this.saving.set(false),
    });
  }

  addExperience() { this.experiences.update(e => [...e, { company:'', position:'', startDate:'', isCurrent:false, description:'' }]); }
  addSkill()      { this.skills.update(s => [...s, { name:'', level: 3 }]); }
  addLanguage()   { this.languages.update(l => [...l, { name:'', level:'B1' }]); }
}
