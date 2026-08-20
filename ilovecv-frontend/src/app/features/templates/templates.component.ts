import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-templates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <div class="page-header">
        <h1 class="page-title">CV Templates</h1>
        <p class="page-subtitle">Professional designs optimized for ATS and visual impact</p>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap gap-3">
        <button *ngFor="let f of filters" (click)="activeFilter.set(f.value); load()"
                [class]="activeFilter() === f.value ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'">
          {{ f.label }}
        </button>
        <div class="ml-auto">
          <input [(ngModel)]="search" (input)="load()" type="text" class="input text-sm py-2 w-48" placeholder="Search templates..." />
        </div>
      </div>

      <!-- Grid -->
      @if (loading()) {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="skeleton h-72 rounded-2xl"></div>
          }
        </div>
      } @else {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (t of templates(); track t.id) {
            <div class="card overflow-hidden group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
              <!-- Thumbnail -->
              <div class="h-48 bg-gradient-to-br from-brand-50 to-purple-50 relative overflow-hidden flex items-center justify-center">
                @if (t.thumbnailUrl) {
                  <img [src]="t.thumbnailUrl" [alt]="t.name" class="w-full h-full object-cover" />
                } @else {
                  <div class="text-center space-y-2">
                    <svg class="w-12 h-12 text-brand-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    <p class="text-brand-400 text-xs font-medium">{{ t.name }}</p>
                  </div>
                }
                <!-- Badges overlay -->
                <div class="absolute top-3 left-3 flex flex-col gap-1.5">
                  @if (t.isFree) { <span class="badge-green">FREE</span> }
                  @if (t.isOfficial) { <span class="badge-purple">Official</span> }
                </div>
                <!-- Hover overlay -->
                <div class="absolute inset-0 bg-brand-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button class="btn-sm bg-white text-brand-700 hover:bg-brand-50">Preview</button>
                  <button (click)="selectTemplate(t)" class="btn-sm bg-brand-500 text-white hover:bg-brand-600">Use this</button>
                </div>
              </div>
              <!-- Info -->
              <div class="p-4 space-y-2">
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold text-slate-800 text-sm">{{ t.name }}</h3>
                  <span class="font-bold text-slate-900 text-sm">{{ t.isFree ? 'Free' : '$' + t.price }}</span>
                </div>
                @if (t.description) {
                  <p class="text-slate-400 text-xs line-clamp-2">{{ t.description }}</p>
                }
                <div class="flex items-center justify-between pt-1">
                  <div class="flex flex-wrap gap-1">
                    @for (tag of (t.tags || []).slice(0,2); track tag) {
                      <span class="badge-slate text-xs">{{ tag }}</span>
                    }
                  </div>
                  @if (t.downloadCount > 0) {
                    <span class="text-slate-400 text-xs">{{ t.downloadCount }} uses</span>
                  }
                </div>
              </div>
            </div>
          }
        </div>

        @if (templates().length === 0) {
          <div class="card p-12 text-center">
            <p class="text-slate-500">No templates found</p>
          </div>
        }
      }
    </div>
  `,
})
export class TemplatesComponent implements OnInit {
  templates = signal<any[]>([]);
  loading   = signal(true);
  search    = '';
  activeFilter = signal<string | null>(null);

  filters = [
    { label: 'All', value: null },
    { label: 'Free', value: 'free' },
    { label: 'Official', value: 'official' },
    { label: 'Premium', value: 'premium' },
  ];

  constructor(private api: ApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const params: any = {};
    if (this.activeFilter() === 'free') params['free'] = true;
    if (this.activeFilter() === 'official') params['official'] = true;
    if (this.search) params['search'] = this.search;

    this.api.get<any>('/templates', params).subscribe({
      next: (res) => { this.templates.set((res.data as any)?.items || res.data || []); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  selectTemplate(t: any) {
    // Navigate to CV builder with template selected
    // TODO: implement router navigation with template param
  }
}
