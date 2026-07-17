import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { OAuthService, OAuthEvent } from 'angular-oauth2-oidc';
import { environment } from '@env/environment';
import type { UserSession } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly oAuth = inject(OAuthService);
  private readonly router = inject(Router);

  // ─── Signals ───────────────────────────────────────────────────────────────
  private readonly _session = signal<UserSession | null>(null);
  private readonly _loading = signal(true);

  readonly session    = this._session.asReadonly();
  readonly loading    = this._loading.asReadonly();
  readonly isLoggedIn = computed(() => this._session() !== null);
  readonly isAdmin    = computed(() => {
    const s = this._session();
    return s?.roles.some((r) => ['tenant_admin', 'superadmin'].includes(r)) ?? false;
  });
  readonly isSuperAdmin = computed(() =>
    this._session()?.roles.includes('superadmin') ?? false
  );

  // ─── Initialise ────────────────────────────────────────────────────────────

  async initialise(): Promise<void> {
    this.oAuth.configure({
      issuer:            environment.keycloak.issuer,
      clientId:          environment.keycloak.clientId,
      redirectUri:       environment.keycloak.redirectUri,
      postLogoutRedirectUri: environment.keycloak.postLogoutRedirectUri,
      scope:             environment.keycloak.scope,
      responseType:      environment.keycloak.responseType,
      disablePKCE:       environment.keycloak.disablePKCE,
      requireHttps:      environment.keycloak.requireHttps,
      strictDiscoveryDocumentValidation: environment.keycloak.strictDiscoveryDocumentValidation,
      clockSkewInSec:    environment.keycloak.clockSkewInSec,
      showDebugInformation: environment.keycloak.showDebugInformation,
      useSilentRefresh:  true,
      silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',
      timeoutFactor:     0.75,
      clearHashAfterLogin: true,
    });

    this.oAuth.setupAutomaticSilentRefresh();

    this.oAuth.events.subscribe((event: OAuthEvent) => {
      if (event.type === 'token_received' || event.type === 'token_refreshed') {
        this.syncSession();
      }
      if (event.type === 'token_error' || event.type === 'token_expires') {
        this._session.set(null);
      }
    });

    try {
      await this.oAuth.loadDiscoveryDocumentAndTryLogin();
      this.syncSession();
    } catch (err) {
      console.error('[AuthService] OIDC init error', err);
    } finally {
      this._loading.set(false);
    }
  }

  // ─── Sign in / out ─────────────────────────────────────────────────────────

  login(returnUrl = '/'): void {
    sessionStorage.setItem('returnUrl', returnUrl);
    this.oAuth.initCodeFlow();
  }

  async logout(): Promise<void> {
    this._session.set(null);
    await this.oAuth.revokeTokenAndLogout();
  }

  // ─── Token access ──────────────────────────────────────────────────────────

  getAccessToken(): string {
    return this.oAuth.getAccessToken();
  }

  hasPermission(permission: string): boolean {
    return this._session()?.permissions.includes(permission) ?? false;
  }

  hasRole(role: string): boolean {
    return this._session()?.roles.includes(role) ?? false;
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  private syncSession(): void {
    const token = this.oAuth.getAccessToken();
    if (!token) { this._session.set(null); return; }

    try {
      const claims = this.oAuth.getIdentityClaims() as Record<string, unknown>;
      this._session.set({
        sub:        claims['sub'] as string,
        email:      claims['email'] as string,
        name:       claims['name'] as string,
        tenantId:   claims['tenant_id'] as string,
        tenantName: (claims['tenant_name'] as string) ?? '',
        roles:      (claims['roles'] as string[]) ?? [],
        permissions:(claims['permissions'] as string[]) ?? [],
      });
    } catch {
      this._session.set(null);
    }
  }
}
