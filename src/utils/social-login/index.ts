export * from './oidc'
import { GoogleSocialLogin, GoogleSocialLoginOptions } from './google'

export function googleLoginUrl(options: GoogleSocialLoginOptions): string {
    return new GoogleSocialLogin(options).getAuthUrl()
}