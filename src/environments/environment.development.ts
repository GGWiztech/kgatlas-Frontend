export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5080',
  keycloak: {
    issuer: 'http://localhost:8080/realms/kgatlas',
    clientId: 'kgatlas-web',
    redirectUri: window.location.origin + '/login',
    postLogoutRedirectUri: window.location.origin + '/login',
    scope: 'openid profile email kgatlas-claims',
    responseType: 'code',
    disablePKCE: false,
    requireHttps: false,
    showDebugInformation: true,
    strictDiscoveryDocumentValidation: true,
    clockSkewInSec: 10,
  },
};
