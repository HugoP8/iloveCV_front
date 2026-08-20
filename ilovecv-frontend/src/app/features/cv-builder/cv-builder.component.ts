import { Component, OnInit, signal, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-cv-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="page-title">{{ id ? 'Edit Resume' : 'New Resume' }}</h1>
          <p class="page-subtitle">Build your professional resume step by step</p>
        </div>
        <div class="flex gap-3">
          <button (click)="save()" [disabled]="saving()" class="btn-primary">
            @if (saving()) { <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> }
            {{ saving() ? 'Saving...' : 'Save Resume' }}
          </button>
        </div>
      </div>

      @if (saved()) {
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3 text-emerald-700 text-sm animate-fadeIn">
          <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          Resume saved successfully!
        </div>
      }

      <div class="grid lg:grid-cols-3 gap-6">

        <!-- Sidebar: sections nav -->
        <div class="lg:col-span-1">
          <div class="card p-4 space-y-1 sticky top-6">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-3">Sections</p>
            @for (section of sections; track section.id) {
              <button (click)="activeSection.set(section.id)"
                      [class]="activeSection() === section.id ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'text-slate-600 hover:bg-slate-50'"
                      class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left">
                <span class="text-base">{{ section.icon }}</span>
                {{ section.label }}
                @if (sectionHasData(section.id)) {
                  <svg class="w-4 h-4 text-emerald-500 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                }
              </button>
            }
          </div>
        </div>

        <!-- Content area -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Title -->
          @if (activeSection() === 'meta') {
            <div class="card p-6 space-y-4 animate-fadeIn">
              <h2 class="font-semibold text-slate-800">Resume Details</h2>
              <div>
                <label class="label">Resume Title</label>
                <input type="text" [formControl]="titleControl" class="input" placeholder="e.g. Software Engineer Resume" />
              </div>
              <button (click)="loadFromProfile()" class="btn-secondary text-sm">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                Auto-fill from my profile
              </button>
            </div>
          }

          <!-- Personal Info -->
          @if (activeSection() === 'personal') {
            <div class="card p-6 space-y-4 animate-fadeIn">
              <h2 class="font-semibold text-slate-800">Personal Information</h2>
              <div class="grid sm:grid-cols-2 gap-4">
                <div><label class="label">First Name</label><input type="text" [(ngModel)]="content['firstName']" class="input" placeholder="John" /></div>
                <div><label class="label">Last Name</label><input type="text" [(ngModel)]="content['lastName']" class="input" placeholder="Doe" /></div>
                <div><label class="label">Job Title</label><input type="text" [(ngModel)]="content['jobTitle']" class="input" placeholder="Software Engineer" /></div>
                <div><label class="label">Email</label><input type="email" [(ngModel)]="content['email']" class="input" placeholder="john@example.com" /></div>
                <div><label class="label">Phone</label><input type="text" [(ngModel)]="content['phone']" class="input" placeholder="+1 234 567 890" /></div>
                <div><label class="label">Location</label><input type="text" [(ngModel)]="content['location']" class="input" placeholder="City, Country" /></div>
                <div><label class="label">LinkedIn</label><input type="text" [(ngModel)]="content['linkedinUrl']" class="input" placeholder="linkedin.com/in/johndoe" /></div>
                <div><label class="label">Portfolio</label><input type="text" [(ngModel)]="content['portfolioUrl']" class="input" placeholder="johndoe.dev" /></div>
              </div>
              <div><label class="label">Professional Summary</label><textarea [(ngModel)]="content['summary']" rows="4" class="input resize-none" placeholder="Write a compelling professional summary in 3-4 sentences..."></textarea></div>
            </div>
          }

          <!-- Experience -->
          @if (activeSection() === 'experience') {
            <div class="space-y-4 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Work Experience</h2>
                <button (click)="addExperience()" class="btn-secondary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                  Add Experience
                </button>
              </div>
              @for (exp of getExperiences(); track $index) {
                <div class="card p-6 space-y-4">
                  <div class="flex items-center justify-between">
                    <h3 class="font-medium text-slate-700">Experience {{ $index + 1 }}</h3>
                    <button (click)="removeExperience($index)" class="btn-icon text-red-400 hover:text-red-500 hover:bg-red-50">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div><label class="label">Company</label><input type="text" [(ngModel)]="exp['company']" class="input" placeholder="Acme Corp" /></div>
                    <div><label class="label">Position</label><input type="text" [(ngModel)]="exp['position']" class="input" placeholder="Senior Developer" /></div>
                    <div><label class="label">Start Date</label><input type="month" [(ngModel)]="exp['startDate']" class="input" /></div>
                    <div><label class="label">End Date</label><input type="month" [(ngModel)]="exp['endDate']" class="input" [disabled]="exp['isCurrent']" /></div>
                  </div>
                  <div class="flex items-center gap-2">
                    <input type="checkbox" [(ngModel)]="exp['isCurrent']" id="cur_{{$index}}" class="rounded text-brand-500" />
                    <label [for]="'cur_' + $index" class="text-sm text-slate-600">Currently working here</label>
                  </div>
                  <div><label class="label">Description & Achievements</label><textarea [(ngModel)]="exp['description']" rows="4" class="input resize-none" placeholder="• Led development of...&#10;• Increased performance by 40%...&#10;• Collaborated with cross-functional teams..."></textarea></div>
                </div>
              }
              @if (!getExperiences().length) {
                <div class="card p-8 text-center text-slate-400">
                  <p>No experience added yet. Click "Add Experience" to get started.</p>
                </div>
              }
            </div>
          }

          <!-- Education -->
          @if (activeSection() === 'education') {
            <div class="space-y-4 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Education</h2>
                <button (click)="addEducation()" class="btn-secondary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                  Add Education
                </button>
              </div>
              @for (edu of getEducation(); track $index) {
                <div class="card p-6 space-y-4">
                  <div class="flex items-center justify-between">
                    <h3 class="font-medium text-slate-700">Education {{ $index + 1 }}</h3>
                    <button (click)="removeEducation($index)" class="btn-icon text-red-400 hover:text-red-500 hover:bg-red-50">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div><label class="label">Institution</label><input type="text" [(ngModel)]="edu['institution']" class="input" placeholder="MIT" /></div>
                    <div><label class="label">Degree</label><input type="text" [(ngModel)]="edu['degree']" class="input" placeholder="Bachelor of Science" /></div>
                    <div><label class="label">Field of Study</label><input type="text" [(ngModel)]="edu['field']" class="input" placeholder="Computer Science" /></div>
                    <div><label class="label">Graduation Year</label><input type="number" [(ngModel)]="edu['year']" class="input" placeholder="2020" /></div>
                  </div>
                </div>
              }
              @if (!getEducation().length) {
                <div class="card p-8 text-center text-slate-400"><p>No education added yet.</p></div>
              }
            </div>
          }

          <!-- Skills -->
          @if (activeSection() === 'skills') {
            <div class="card p-6 space-y-5 animate-fadeIn">
              <div class="flex items-center justify-between">
                <h2 class="font-semibold text-slate-800">Skills</h2>
                <button (click)="addSkill()" class="btn-secondary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                  Add Skill
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                @for (skill of getSkills(); track $index) {
                  <div class="flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl px-3 py-1.5 group">
                    <input type="text" [(ngModel)]="skill['name']" class="bg-transparent text-sm text-brand-700 font-medium outline-none w-24" placeholder="Skill name" />
                    <button (click)="removeSkill($index)" class="text-brand-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                }
              </div>
              <p class="text-slate-400 text-xs">Pro tip: Add skills that match the job description to boost your ATS score</p>
            </div>
          }

          <!-- Navigation arrows -->
          <div class="flex items-center justify-between pt-2">
            <button (click)="prevSection()" [disabled]="!hasPrev()" class="btn-secondary btn-sm disabled:opacity-30">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
              Previous
            </button>
            <span class="text-slate-400 text-sm">{{ currentSectionIdx() + 1 }} / {{ sections.length }}</span>
            <button (click)="nextSection()" [disabled]="!hasNext()" class="btn-primary btn-sm disabled:opacity-30">
              Next
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CvBuilderComponent implements OnInit {
  @Input() id?: string;

  sections = [
    { id: 'meta',       icon: '📄', label: 'Resume Details' },
    { id: 'personal',   icon: '👤', label: 'Personal Info' },
    { id: 'experience', icon: '💼', label: 'Experience' },
    { id: 'education',  icon: '🎓', label: 'Education' },
    { id: 'skills',     icon: '⚡', label: 'Skills' },
  ];

  private fb     = inject(FormBuilder);
  private api    = inject(ApiService);
  private router = inject(Router);

  activeSection = signal('meta');
  saving        = signal(false);
  saved         = signal(false);
  content: Record<string, any> = {};
  titleControl  = this.fb.nonNullable.control('', Validators.required);

  constructor() {}

  ngOnInit() {
    if (this.id) this.loadResume(this.id);
  }

  loadResume(id: string) {
    this.api.get<any>(`/resumes/${id}`).subscribe({
      next: (res) => {
        const r = res.data;
        this.titleControl.setValue(r.title);
        this.content = r.content || {};
      },
    });
  }

  loadFromProfile() {
    this.api.get<any>('/profiles/me').subscribe({
      next: (res) => {
        const p = res.data;
        this.content = {
          ...this.content,
          firstName: p.firstName, lastName: p.lastName,
          jobTitle: p.jobTitle, phone: p.phone, location: p.location,
          linkedinUrl: p.linkedinUrl, portfolioUrl: p.portfolioUrl,
          experiences: p.experiences || [],
          education: p.education || [],
          skills: (p.skills || []).map((s: any) => ({ name: s.name })),
        };
      },
    });
  }

  save() {
    this.saving.set(true);
    const payload = { title: this.titleControl.value, content: this.content };
    const req = this.id
      ? this.api.patch(`/resumes/${this.id}`, payload)
      : this.api.post<any>('/resumes', payload);

    req.subscribe({
      next: (res: any) => {
        this.saving.set(false);
        this.saved.set(true);
        if (!this.id) this.router.navigate(['/cv-builder', res.data.id]);
        setTimeout(() => this.saved.set(false), 3000);
      },
      error: () => this.saving.set(false),
    });
  }

  // Section navigation
  currentSectionIdx = () => this.sections.findIndex(s => s.id === this.activeSection());
  hasPrev = () => this.currentSectionIdx() > 0;
  hasNext = () => this.currentSectionIdx() < this.sections.length - 1;
  prevSection() { if (this.hasPrev()) this.activeSection.set(this.sections[this.currentSectionIdx() - 1].id); }
  nextSection() { if (this.hasNext()) this.activeSection.set(this.sections[this.currentSectionIdx() + 1].id); }

  sectionHasData(id: string): boolean {
    if (id === 'personal') return !!this.content['firstName'];
    if (id === 'experience') return (this.content['experiences'] || []).length > 0;
    if (id === 'education') return (this.content['education'] || []).length > 0;
    if (id === 'skills') return (this.content['skills'] || []).length > 0;
    return !!this.titleControl.value;
  }

  // Array helpers
  getExperiences(): any[] { return this.content['experiences'] || []; }
  getEducation():   any[] { return this.content['education'] || []; }
  getSkills():      any[] { return this.content['skills'] || []; }

  addExperience()  { this.content['experiences'] = [...this.getExperiences(), { company:'', position:'', startDate:'', isCurrent:false, description:'' }]; }
  addEducation()   { this.content['education'] = [...this.getEducation(), { institution:'', degree:'', field:'', year:'' }]; }
  addSkill()       { this.content['skills'] = [...this.getSkills(), { name:'' }]; }

  removeExperience(i: number) { this.content['experiences'] = this.getExperiences().filter((_: any, idx: number) => idx !== i); }
  removeEducation(i: number)  { this.content['education'] = this.getEducation().filter((_: any, idx: number) => idx !== i); }
  removeSkill(i: number)      { this.content['skills'] = this.getSkills().filter((_: any, idx: number) => idx !== i); }
}
