import { InjectModel } from "@nestjs/mongoose";
import { googleLoginUrl, OidcAuthorizationRequest } from "@utils";

import {
    APP_HOMEPAGE_URL,
    GOOGLE_LOGIN_CLIENT_ID,
    GOOGLE_LOGIN_CLIENT_SECRET,
} from '@environments'
import { Injectable } from "@nestjs/common";

export interface SocialLoginAuthorization {
  url: string
  transaction?: OidcAuthorizationRequest['transaction']
}

const googleOptions = {
  clientId: GOOGLE_LOGIN_CLIENT_ID,
  clientSecret: GOOGLE_LOGIN_CLIENT_SECRET
}

@Injectable()
export class SocialLoginService {
    // constructor(
    //     @InjectModel(UserSocialAccountModel.name)
    //     private readonly userSocialAccountModel: Model<UserScoail
    // )

    private static callbackUrl(kind: "google"): string {
        return `${APP_HOMEPAGE_URL}/connect/${kind}/callback`
    }

    public async authUrl(
        kind: "google",
        state: string,
    ): Promise<SocialLoginAuthorization | undefined> {
        const redirectUrl = SocialLoginService.callbackUrl(kind)

        return {
            url: googleLoginUrl({
                ...googleOptions,
                redirectUrl,
                state
            })
        }
    }
}