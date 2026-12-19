import { google } from 'googleapis'


export interface GoogleSocialLoginOptions {
  clientId: string
  clientSecret: string
  redirectUrl: string
  state?: string
}

export class GoogleSocialLogin {
    constructor(private readonly options: GoogleSocialLoginOptions) {}

    public getAuthUrl(): string {
        const oauth2Client = this.getOauth2Client()
        return oauth2Client.generateAuthUrl({
            scope: ['openid', 'email', 'profile'],
            redirect_uri: this.options.redirectUrl,
            state: this.options.state
        })
    }

    private getOauth2Client() {
        return new google.auth.OAuth2(
            this.options.clientId,
            this.options.clientSecret,
            this.options.redirectUrl
        )
    }
}