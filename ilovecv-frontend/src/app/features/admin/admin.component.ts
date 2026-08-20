import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fadeIn">
      <div class="page-header">
        <h1 class="page-title">Admin Panel</h1>
        <p class="page-subtitle">Manage users, plans, vendors and platform metrics</p>
      </div>

      <!-- Tab nav -->
      <div class="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        @for (tab of tabs; track tab.id) {
          <button (click)="activeTab.set(tab.id)"
                  [class]="activeTab() === tab.id ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'"
                  class="px-4 py-2 rounded-lg text-sm font-medium transition-all">
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- Dashboard tab -->
      @if (activeTab() === 'dashboard') {
        <div class="space-y-6 animate-fadeIn">
          @if (metrics()) {
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="card p-6"><p class="text-3xl font-bold text-slate-900">{{ metrics().totalUsers }}</p><p class="text-slate-500 text-sm mt-1">Total Users</p></div>
              <div class="card p-6"><p class="text-3xl font-bold text-emerald-600">{{ metrics().activeUsers }}</p><p class="text-slate-500 text-sm mt-1">Active Users</p></div>
              <div class="card p-6"><p class="text-3xl font-bold text-brand-600">{{ metrics().totalResumes }}</p><p class="text-slate-500 text-sm mt-1">Resumes Created</p></div>
              <div class="card p-6">
                <p class="text-3xl font-bold text-purple-600">\${{ metrics().totalRevenue | number:'1.0-0' }}</p>
                <p class="text-slate-500 text-sm mt-1">Total Revenue</p>
              </div>
            </div>
            <!-- Recent users -->
            <div class="card p-6 space-y-4">
              <h3 class="font-semibold text-slate-800">Recent Users</h3>
              <div class="space-y-2">
                @for (u of recentUsers(); track u.id) {
                  <div class="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50">
                    <div class="w-9 h-9 bg-gradient-to-br from-brand-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {{ u.profile?.firstName?.[0] || u.email[0].toUpperCase() }}
                    </div>
                    <div class="flex-1">
                      <p class="text-sm font-medium text-slate-700">{{ u.profile?.firstName }} {{ u.profile?.lastName }}</p>
                      <p class="text-xs text-slate-400">{{ u.email }}</p>
                    </div>
                    <span [class]="u.role === 'ADMIN' ? 'badge-purple' : 'badge-slate'">{{ u.role }}</span>
                    <span [class]="u.isActive ? 'badge-green' : 'badge-red'">{{ u.isActive ? 'Active' : 'Inactive' }}</span>
                    <span class="text-xs text-slate-400">{{ u.createdAt | date:'shortDate' }}</span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Users tab -->
      @if (activeTab() === 'users') {
        <div class="space-y-4 animate-fadeIn">
          <div class="flex gap-3">
            <input [(ngModel)]="userSearch" (input)="loadUsers()" type="text" class="input text-sm py-2 max-w-xs" placeholder="Search by email..." />
          </div>
          <div class="card overflow-hidden">
            <table class="w-full">
              <thead class="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Joined</th>
                  <th class="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50">
                @for (u of users(); track u.id) {
                  <tr class="hover:bg-slate-50 transition-colors">
                    <td class="px-4 py-3">
                      <div>
                        <p class="text-sm font-medium text-slate-700">{{ u.profile?.firstName }} {{ u.profile?.lastName }}</p>
                        <p class="text-xs text-slate-400">{{ u.email }}</p>
                      </div>
                    </td>
                    <td class="px-4 py-3"><span [class]="u.role === 'ADMIN' ? 'badge-purple' : u.role === 'VENDOR' ? 'badge-blue' : 'badge-slate'">{{ u.role }}</span></td>
                    <td class="px-4 py-3"><span [class]="u.isSuspended ? 'badge-red' : u.isActive ? 'badge-green' : 'badge-slate'">{{ u.isSuspended ? 'Suspended' : u.isActive ? 'Active' : 'Inactive' }}</span></td>
                    <td class="px-4 py-3 text-xs text-slate-400">{{ u.createdAt | date:'shortDate' }}</td>
                    <td class="px-4 py-3">
                      <div class="flex gap-2 justify-end">
                        @if (!u.isSuspended) {
                          <button (click)="suspendUser(u.id)" class="btn-sm btn-ghost text-red-500 hover:bg-red-50 text-xs">Suspend</button>
                        } @else {
                          <button (click)="activateUser(u.id)" class="btn-sm btn-ghost text-emerald-600 text-xs">Activate</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
            @if (usersLoading()) {
              <div class="p-8 text-center text-slate-400">Loading...</div>
            }
          </div>
        </div>
      }

      <!-- Plans tab -->
      @if (activeTab() === 'plans') {
        <div class="space-y-4 animate-fadeIn">
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (plan of adminPlans(); track plan.id) {
              <div class="card p-6 space-y-3">
                <div class="flex items-center justify-between">
                  <h3 class="font-bold text-slate-800">{{ plan.name }}</h3>
                  <span [class]="plan.isActive ? 'badge-green' : 'badge-red'">{{ plan.isActive ? 'Active' : 'Inactive' }}</span>
                </div>
                <p class="text-2xl font-black text-brand-600">\${{ plan.price }}<span class="text-sm font-normal text-slate-400">/mo</span></p>
                <div class="text-xs text-slate-500 space-y-1">
                  <p>Max Resumes: {{ plan.maxResumes === -1 ? 'Unlimited' : plan.maxResumes }}</p>
                  <p>ATS Analyses: {{ plan.maxAtsAnalyses === -1 ? 'Unlimited' : plan.maxAtsAnalyses }}</p>
                  <p>Cover Letters: {{ plan.maxCoverLetters === -1 ? 'Unlimited' : plan.maxCoverLetters }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Vendors tab -->
      @if (activeTab() === 'vendors') {
        <div class="space-y-4 animate-fadeIn">
          <div class="card overflow-hidden">
            <table class="w-full">
              <thead class="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Vendor</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">WhatsApp</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Sales</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Revenue</th>
                  <th class="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50">
                @for (v of vendors(); track v.id) {
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3">
                      <p class="text-sm font-medium text-slate-700">{{ v.user?.profile?.firstName }} {{ v.user?.profile?.lastName }}</p>
                      <p class="text-xs text-slate-400">{{ v.user?.email }}</p>
                    </td>
                    <td class="px-4 py-3 text-sm text-slate-600">{{ v.whatsappNumber || '—' }}</td>
                    <td class="px-4 py-3"><span class="font-semibold text-slate-800">{{ v.totalSales }}</span></td>
                    <td class="px-4 py-3"><span class="font-semibold text-emerald-600">\${{ v.totalRevenue }}</span></td>
                    <td class="px-4 py-3"><span [class]="v.isActive ? 'badge-green' : 'badge-red'">{{ v.isActive ? 'Active' : 'Inactive' }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminComponent implements OnInit {
  tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'users',     label: 'Users' },
    { id: 'plans',     label: 'Plans' },
    { id: 'vendors',   label: 'Vendors' },
  ];

  activeTab    = signal('dashboard');
  metrics      = signal<any>(null);
  recentUsers  = signal<any[]>([]);
  users        = signal<any[]>([]);
  usersLoading = signal(false);
  adminPlans   = signal<any[]>([]);
  vendors      = signal<any[]>([]);
  userSearch   = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadDashboard();
    this.loadUsers();
    this.loadPlans();
    this.loadVendors();
  }

  loadDashboard() {
    this.api.get<any>('/admin/dashboard').subscribe({
      next: (res) => {
        this.metrics.set(res.data.metrics);
        this.recentUsers.set(res.data.recentUsers || []);
      },
    });
  }

  loadUsers() {
    this.usersLoading.set(true);
    this.api.get<any>('/users', { page: 1, limit: 50, search: this.userSearch || undefined }).subscribe({
      next: (res) => { this.users.set((res.data as any)?.items || []); this.usersLoading.set(false); },
      error: () => this.usersLoading.set(false),
    });
  }

  loadPlans() {
    this.api.get<any[]>('/subscriptions/plans').subscribe({ next: r => this.adminPlans.set(r.data as any[]) });
  }

  loadVendors() {
    this.api.get<any>('/admin/vendors').subscribe({ next: r => this.vendors.set(r.data) });
  }

  suspendUser(id: string) {
    const reason = prompt('Suspension reason:');
    if (!reason) return;
    this.api.patch(`/users/${id}/suspend`, { reason }).subscribe(() => this.loadUsers());
  }

  activateUser(id: string) {
    this.api.patch(`/users/${id}/activate`, {}).subscribe(() => this.loadUsers());
  }
}
