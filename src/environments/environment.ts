// src/environments/environment.ts — base (replaced at build time)
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5000',
  keycloak: {
    issuer: 'http://localhost:8080/realms/kgatlas',
    clientId: 'kgatlas-web',
    redirectUri: window.location.origin + '/login',
    postLogoutRedirectUri: window.location.origin + '/login',
    scope: 'openid profile email kgatlas-claims',
    responseType: 'code',
    disablePKCE: false,      // be explicit, don't rely on defaults
    requireHttps: false,
    showDebugInformation: true,
    strictDiscoveryDocumentValidation: true,
    clockSkewInSec: 10,
  },
};
