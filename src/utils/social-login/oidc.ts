export interface OidcAuthorizationRequest {
  url: string
  transaction: {
    codeVerifier: string
    nonce: string
  }
}