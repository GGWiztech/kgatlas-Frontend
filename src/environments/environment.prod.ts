export const environment = {
  production: true,
  apiBaseUrl: 'https://api.kgatlas.io',
  keycloak: {
    issuer: 'https://auth.kgatlas.io/realms/kgatlas',
    clientId: 'kgatlas-web',
    redirectUri: window.location.origin + '/login',
    postLogoutRedirectUri: window.location.origin + '/login',
    scope: 'openid profile email kgatlas-claims',
    responseType: 'code',
    disablePKCE: false,
    requireHttps: true,
    strictDiscoveryDocumentValidation: true,
    clockSkewInSec: 10,
    showDebugInformation: false,
  },
};
