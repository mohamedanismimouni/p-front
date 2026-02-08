export const environment = {
  production: false,
  apiUrl: 'http://localhost:4200/api',
  
  oauth: {
    issuer: 'https://authmfamoa.web.bpifrance.fr',
    clientId: 't1kCSwIqxSO6FtS8KH8b',
    redirectUri: 'http://localhost:4200',
    postLogoutRedirectUri: 'http://localhost:4200',
    scope: 'openid profile email offline_access',
    authorizationEndpoint: 'https://authmfappd.web.bpifrance.fr/oauth2/authorize',
    tokenEndpoint: 'https://authmfappd.web.bpifrance.fr/oauth2/token',
    userInfoEndpoint: 'https://authmfappd.web.bpifrance.fr/oauth2/userinfo',
    revocationEndpoint: 'https://authmfappd.web.bpifrance.fr/oauth2/revoke',
    endSessionEndpoint: 'https://authmfappd.web.bpifrance.fr/oauth2/logout',
    tokenRefreshEnabled: true,
    usePkce: true, // Always true for SPAs
    responseType: 'code', // Authorization Code Flow
    tokenRefreshOffsetSeconds: 300, // Refresh 5 min before expiration
    silentRefreshEnabled: true,
    sessionChecksEnabled: true,
    idleTimeoutSeconds: 3600
  },
  // Public endpoints that don't require authentication
  publicEndpoints: [
    '/api/public',
    '/api/health',
    '/api/version'
  ]
};