import { Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common'
import { Logger } from '@utils'

import { helper } from '@qubiform/utils'
import { AuthService, RedisService, SocialLoginService } from '@service'

const { isValid } = helper
const OAUTH_STATE_TTL = '10m'

@Controller()
export class SocialLoginController {
    private readonly logger: Logger

    constructor(
        private readonly socialLoginService: SocialLoginService,
        private readonly authService: AuthService,
        private readonly redisService: RedisService
    ) {
        this.logger = new Logger(SocialLoginController.name)
    }

    @Get('/connect/:kind')
    async authUrl(
        @Param('kind') kind: string,
        @Query() query: Record<string, string>,
        @Req() req: any,
        @Res() res: any
    ) {
        if (helper.isEmpty(query.state)) {
            return res.render('index', {
                payload: {
                    error: `Unable_connect_${kind}`.toUpperCase()
                }
            })
        }

        const oauthState = await this.authService.createOAuthState(req, res, query.state)
        const authorization = await this.socialLoginService.authUrl(kind as "google", oauthState)

        if (authorization?.transaction) {
            await this.authService.storeOAuthTransaction(oauthState, authorization.transaction)
        }

        // Store redirect_uri to redis
        if (isValid(query.redirect_uri)) {
            const key = `redirect_uri:${oauthState}`

            await this.redisService.set({
                key,
                value: query.redirect_uri,
                duration: OAUTH_STATE_TTL
            })
        }

        if (helper.isEmpty(authorization?.url)) {
            return res.render('index', {
                data: {
                    error: `Unable_connect_${kind}`.toUpperCase()
                }
            })
        }

        res.redirect(302, authorization!.url)
    }
}