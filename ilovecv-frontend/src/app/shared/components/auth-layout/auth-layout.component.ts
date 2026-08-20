import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-brand-950 to-purple-950 flex">
      <!-- Left branding panel (desktop) -->
      <div class="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <!-- Background decorations -->
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-brand-500/10 blur-3xl"></div>
          <div class="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl"></div>
        </div>

        <div class="relative">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-gradient-to-br from-brand-400 to-purple-500 rounded-xl flex items-center justify-center">
              <span class="text-white font-bold text-lg">i</span>
            </div>
            <span class="text-white font-bold text-xl">iLoveCV</span>
          </div>
        </div>

        <div class="relative space-y-8">
          <div>
            <h1 class="text-4xl font-bold text-white leading-tight">
              Love your resume.<br>
              <span class="text-brand-300">Get the interview.</span>
            </h1>
            <p class="text-slate-400 mt-4 text-lg leading-relaxed">
              AI-powered resume optimization that helps you pass ATS filters and land more interviews.
            </p>
          </div>

          <!-- Stats -->
          <div class="grid grid-cols-3 gap-6">
            <div>
              <div class="text-2xl font-bold text-white">95%</div>
              <div class="text-slate-400 text-sm mt-1">ATS pass rate</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-white">3x</div>
              <div class="text-slate-400 text-sm mt-1">More interviews</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-white">10k+</div>
              <div class="text-slate-400 text-sm mt-1">Professionals</div>
            </div>
          </div>

          <!-- Testimonial -->
          <div class="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <p class="text-slate-300 italic text-sm leading-relaxed">
              "iLoveCV helped me optimize my resume and I got callbacks from 4 companies in one week. Incredible tool!"
            </p>
            <div class="flex items-center gap-3 mt-4">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">M</div>
              <div>
                <div class="text-white text-sm font-medium">María García</div>
                <div class="text-slate-400 text-xs">Software Engineer</div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-slate-600 text-xs relative">
          © 2025 iLoveCV. All rights reserved.
        </div>
      </div>

      <!-- Right: form panel -->
      <div class="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div class="w-full max-w-md animate-slideUp">
          <!-- Mobile logo -->
          <div class="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div class="w-10 h-10 bg-gradient-to-br from-brand-400 to-purple-500 rounded-xl flex items-center justify-center">
              <span class="text-white font-bold text-lg">i</span>
            </div>
            <span class="text-white font-bold text-xl">iLoveCV</span>
          </div>
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AuthLayoutComponent {}
