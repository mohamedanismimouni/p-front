/**
 * Authentication Models
 * Type-safe definitions for OAuth2/OIDC flows
 */

/**
 * OAuth2 Token Response from authorization server
 */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token?: string;
  scope?: string;
}

/**
 * Internal token storage structure
 */
export interface TokenSet {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  tokenType: string;
  expiresAt: number; // Timestamp in milliseconds
  scope?: string;
}

/**
 * JWT Token Claims (OpenID Connect standard claims)
 */
export interface TokenClaims {
  sub: string; // Subject (user ID)
  iss: string; // Issuer
  aud: string | string[]; // Audience
  exp: number; // Expiration time
  iat: number; // Issued at
  auth_time?: number; // Authentication time
  nonce?: string;
  acr?: string; // Authentication Context Class Reference
  amr?: string[]; // Authentication Methods References
  azp?: string; // Authorized party
  
  // OpenID Connect Standard Claims
  name?: string;
  given_name?: string;
  family_name?: string;
  middle_name?: string;
  nickname?: string;
  preferred_username?: string;
  profile?: string;
  picture?: string;
  website?: string;
  email?: string;
  email_verified?: boolean;
  gender?: string;
  birthdate?: string;
  zoneinfo?: string;
  locale?: string;
  phone_number?: string;
  phone_number_verified?: boolean;
  address?: Address;
  updated_at?: number;
  
  // Custom claims (add your app-specific claims)
  roles?: string[];
  permissions?: string[];
  tenant_id?: string;
  [key: string]: any; // Allow additional custom claims
}

export interface Address {
  formatted?: string;
  street_address?: string;
  locality?: string;
  region?: string;
  postal_code?: string;
  country?: string;
}

/**
 * Authentication State
 */
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  error: string | null;
}

/**
 * User Profile (extracted from ID token and userInfo endpoint)
 */
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
  roles?: string[];
  permissions?: string[];
  emailVerified?: boolean;
  [key: string]: any;
}

/**
 * PKCE (Proof Key for Code Exchange) parameters
 */
export interface PkceParams {
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256' | 'plain';
}

/**
 * OAuth2 Authorization Request parameters
 */
export interface AuthorizationRequest {
  client_id: string;
  redirect_uri: string;
  response_type: string;
  scope: string;
  state: string;
  nonce?: string;
  code_challenge: string;
  code_challenge_method: string;
  prompt?: 'none' | 'login' | 'consent' | 'select_account';
  max_age?: number;
  ui_locales?: string;
  id_token_hint?: string;
  login_hint?: string;
  acr_values?: string;
}

/**
 * OAuth2 Token Request parameters
 */
export interface TokenRequest {
  grant_type: 'authorization_code' | 'refresh_token';
  code?: string;
  refresh_token?: string;
  redirect_uri?: string;
  client_id: string;
  code_verifier?: string;
}

/**
 * OAuth2 Error Response
 */
export interface OAuthErrorResponse {
  error: string;
  error_description?: string;
  error_uri?: string;
  state?: string;
}

/**
 * Session State for tracking authentication session
 */
export interface SessionState {
  state: string;
  nonce: string;
  codeVerifier: string;
  createdAt: number;
  expiresAt: number;
  redirectUrl?: string;
}

/**
 * Authorization callback parameters
 */
export interface AuthCallback {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
}

/**
 * Token refresh options
 */
export interface RefreshTokenOptions {
  force?: boolean;
  throwOnError?: boolean;
}

/**
 * Authentication configuration
 */
export interface AuthConfig {
  issuer: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri: string;
  scope: string;
  responseType: string;
  usePkce: boolean;
  discoveryDocument?: string;
  authorizationEndpoint?: string;
  tokenEndpoint?: string;
  userInfoEndpoint?: string;
  revocationEndpoint?: string;
  endSessionEndpoint?: string;
  tokenRefreshEnabled: boolean;
  tokenRefreshOffsetSeconds: number;
  silentRefreshEnabled: boolean;
  sessionChecksEnabled: boolean;
  idleTimeoutSeconds: number;
}