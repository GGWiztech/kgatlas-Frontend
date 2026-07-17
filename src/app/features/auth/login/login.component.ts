import { Component, inject, signal, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, Loader2, Mail, CheckCircle } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'kg-login',
  standalone: true,
  imports: [LucideAngularModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-login">
      <!-- Left panel — branding -->
      <div class="kg-login__brand">
        <div class="kg-login__brand-header">
          <div class="kg-login__logo">K</div>
          <span class="kg-login__brand-name">KG Atlas</span>
        </div>

        <div class="kg-login__brand-content">
          <h1 class="kg-login__heading">
            Foreign Worker<br />Employment Platform
          </h1>
          <p class="kg-login__tagline">
            Manage the complete lifecycle of foreign worker employment — permits,
            renewals, travel, and arrivals — all in one place.
          </p>

          <div class="kg-login__features">
            @for (feature of features; track feature) {
              <div class="kg-login__feature">
                <div class="kg-login__feature-icon">
                  <lucide-icon [img]="CheckIcon" size="12" />
                </div>
                <span>{{ feature }}</span>
              </div>
            }
          </div>
        </div>

        <p class="kg-login__copyright">© {{ year }} KG GILL Consulting. All rights reserved.</p>
      </div>

      <!-- Right panel — sign in -->
      <div class="kg-login__form-panel">
        <div class="kg-login__form-container">
          <div class="kg-login__mobile-brand">
            <div class="kg-login__logo kg-login__logo--small">K</div>
            <span class="kg-login__brand-name kg-login__brand-name--dark">KG Atlas</span>
          </div>

          <div class="kg-login__form-header">
            <h2 class="kg-login__welcome">Welcome back</h2>
            <p class="kg-login__subtitle">Sign in to your tenant account to continue.</p>
          </div>

          @if (error()) {
            <div class="kg-login__error">
              <p>{{ errorMessage() }}</p>
            </div>
          }

          <button class="kg-login__sso-btn" [disabled]="loading()" (click)="signIn()">
            @if (loading()) {
              <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
              Redirecting to sign in…
            } @else {
              <div class="kg-login__sso-icon">K</div>
              Continue with KG Atlas SSO
            }
          </button>

          <div class="kg-login__divider">
            <span>Secured by Keycloak OIDC</span>
          </div>

          <div class="kg-login__info-card">
            <div class="kg-login__info-icon">
              <lucide-icon [img]="MailIcon" size="20" />
            </div>
            <div>
              <p class="kg-login__info-title">Single Sign-On (SSO)</p>
              <p class="kg-login__info-text">
                You'll be redirected to your organisation's identity provider.
                Contact your administrator if you don't have access.
              </p>
            </div>
          </div>

          <p class="kg-login__register">
            Need access? <a routerLink="/register">Register your organisation</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .kg-login { display: flex; min-height: 100vh; }

    .kg-login__brand {
      display: none;
      width: 50%;
      background: var(--kg-brand-900);
      color: white;
      flex-direction: column;
      justify-content: space-between;
      padding: 48px;
    }
    @media (min-width: 1024px) { .kg-login__brand { display: flex; } }

    .kg-login__brand-header { display: flex; align-items: center; gap: 12px; }
    .kg-login__logo {
      width: 40px; height: 40px; border-radius: 12px; background: var(--kg-brand-500);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 18px; color: white; flex-shrink: 0;
    }
    .kg-login__logo--small { width: 36px; height: 36px; font-size: 15px; border-radius: 10px; }
    .kg-login__brand-name { font-weight: 600; font-size: 20px; letter-spacing: -0.01em; }
    .kg-login__brand-name--dark { color: var(--kg-text-primary); }

    .kg-login__brand-content { display: flex; flex-direction: column; gap: 24px; }
    .kg-login__heading { font-size: 36px; font-weight: 700; line-height: 1.2; margin: 0; }
    .kg-login__tagline { font-size: 17px; color: var(--kg-brand-300); line-height: 1.6; margin: 0; }

    .kg-login__features { display: flex; flex-direction: column; gap: 12px; padding-top: 8px; }
    .kg-login__feature { display: flex; align-items: center; gap: 12px; }
    .kg-login__feature-icon {
      width: 20px; height: 20px; border-radius: 50%; background: rgba(91, 167, 223, 0.2);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      color: var(--kg-brand-400);
    }
    .kg-login__feature span { font-size: 14px; color: var(--kg-brand-200); }

    .kg-login__copyright { font-size: 13px; color: var(--kg-brand-500); margin: 0; }

    .kg-login__form-panel {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: 32px; background: var(--kg-bg);
    }
    .kg-login__form-container { width: 100%; max-width: 400px; display: flex; flex-direction: column; gap: 32px; }

    .kg-login__mobile-brand { display: flex; align-items: center; gap: 12px; }
    @media (min-width: 1024px) { .kg-login__mobile-brand { display: none; } }

    .kg-login__form-header { display: flex; flex-direction: column; gap: 8px; }
    .kg-login__welcome { font-size: 30px; font-weight: 700; letter-spacing: -0.02em; color: var(--kg-text-primary); margin: 0; }
    .kg-login__subtitle { font-size: 14px; color: var(--kg-text-secondary); margin: 0; }

    .kg-login__error {
      border: 1px solid #FECACA; background: #FEF2F2; border-radius: 8px;
      padding: 12px 16px;
    }
    .kg-login__error p { font-size: 13px; color: #DC2626; font-weight: 500; margin: 0; }

    .kg-login__sso-btn {
      width: 100%; display: flex; align-items: center; justify-content: center; gap: 12px;
      border-radius: var(--kg-radius-md); border: 1px solid var(--kg-border);
      background: var(--kg-bg); padding: 12px 16px; font-size: 14px; font-weight: 500;
      color: var(--kg-text-primary); cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.05);
      transition: background-color 0.15s;
    }
    .kg-login__sso-btn:hover:not(:disabled) { background: var(--kg-bg-muted); }
    .kg-login__sso-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .kg-login__sso-icon {
      width: 20px; height: 20px; border-radius: 4px; background: var(--kg-brand-900);
      color: white; display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; flex-shrink: 0;
    }

    .kg-login__divider { position: relative; text-align: center; }
    .kg-login__divider::before {
      content: ''; position: absolute; left: 0; right: 0; top: 50%;
      border-top: 1px solid var(--kg-border);
    }
    .kg-login__divider span {
      position: relative; background: var(--kg-bg); padding: 0 12px;
      font-size: 12px; color: var(--kg-text-secondary);
    }

    .kg-login__info-card {
      display: flex; align-items: flex-start; gap: 12px;
      border: 1px solid var(--kg-border); border-radius: var(--kg-radius-lg);
      background: var(--kg-bg-secondary); padding: 16px;
    }
    .kg-login__info-icon {
      width: 40px; height: 40px; border-radius: var(--kg-radius-md);
      background: var(--kg-brand-50); color: var(--kg-brand-600);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .kg-login__info-title { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); margin: 0 0 4px; }
    .kg-login__info-text { font-size: 13px; color: var(--kg-text-secondary); line-height: 1.6; margin: 0; }

    .kg-login__register { text-align: center; font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    .kg-login__register a { color: var(--kg-brand-600); font-weight: 500; text-decoration: none; }
    .kg-login__register a:hover { text-decoration: underline; }

    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { to { transform: rotate(360deg); } }
  `],
})
export class LoginComponent implements OnInit {
  private readonly auth   = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route  = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly error   = signal(false);
  readonly errorMessage = signal('');

  readonly year = new Date().getFullYear();

  readonly features = [
    'End-to-end work permit management',
    'Automated renewal eligibility tracking',
    'Government transaction tracking',
    'Enterprise document management',
  ];

  readonly CheckIcon   = CheckCircle;
  readonly Loader2Icon = Loader2;
  readonly MailIcon    = Mail;

  ngOnInit(): void {
    // If already logged in, redirect to dashboard
    if (this.auth.isLoggedIn()) {
      void this.router.navigateByUrl(this.consumeReturnUrl());
      return;
    }

    // Check for error query params
    const errorParam = this.route.snapshot.queryParamMap.get('error');
    if (errorParam === 'session_expired') {
      this.error.set(true);
      this.errorMessage.set('Your session has expired. Please sign in again.');
    }
  }

  signIn(): void {
    this.loading.set(true);
    const returnUrl = this.route.snapshot.queryParamMap.get('callbackUrl') ?? '/';
    this.auth.login(returnUrl);
  }

  private consumeReturnUrl(): string {
    const returnUrl = sessionStorage.getItem('returnUrl') ?? '/';
    sessionStorage.removeItem('returnUrl');

    return returnUrl.startsWith('/') ? returnUrl : '/';
  }
}
