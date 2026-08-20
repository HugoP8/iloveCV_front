import { Routes } from '@angular/router';
import { authGuard, guestGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // Auth (guest only)
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./shared/components/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/pages/register/register.component').then(m => m.RegisterComponent) },
      { path: 'forgot-password', loadComponent: () => import('./features/auth/pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
      { path: 'reset-password', loadComponent: () => import('./features/auth/pages/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },
      { path: 'verify-email', loadComponent: () => import('./features/auth/pages/verify-email/verify-email.component').then(m => m.VerifyEmailComponent) },
    ],
  },

  // App (authenticated)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/components/app-layout/app-layout.component').then(m => m.AppLayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'profile', loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },
      { path: 'cv-builder', loadComponent: () => import('./features/cv-builder/cv-builder.component').then(m => m.CvBuilderComponent) },
      { path: 'cv-builder/:id', loadComponent: () => import('./features/cv-builder/cv-builder.component').then(m => m.CvBuilderComponent) },
      { path: 'ats-analyzer', loadComponent: () => import('./features/ats-analyzer/ats-analyzer.component').then(m => m.AtsAnalyzerComponent) },
      { path: 'templates', loadComponent: () => import('./features/templates/templates.component').then(m => m.TemplatesComponent) },
      { path: 'cover-letters', loadComponent: () => import('./features/cover-letters/cover-letters.component').then(m => m.CoverLettersComponent) },
      { path: 'payments', loadComponent: () => import('./features/payments/payments.component').then(m => m.PaymentsComponent) },
      { path: 'payment/success', loadComponent: () => import('./features/payments/payment-success/payment-success.component').then(m => m.PaymentSuccessComponent) },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent),
      },
    ],
  },

  // Public profile
  { path: 'u/:username', loadComponent: () => import('./features/public-profile/public-profile.component').then(m => m.PublicProfileComponent) },

  { path: '**', redirectTo: '/auth/login' },
];
