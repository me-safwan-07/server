
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common'
import {
  helper,
  hs,
  ms,
//   isDateExpired,
  nanoid,
  parseNumber,
//   random,
//   timestamp
} from '@qubiform/utils'
import { RedisService } from './redis.service'

import {
  COOKIE_DEVICE_ID_NAME,
  COOKIE_LOGIN_IN_NAME,
  COOKIE_SESSION_NAME,
  CookieOptionsFactory,
  SessionOptionsFactory
} from '@config'

const OAUTH_STATE_COOKIE_NAME = 'QUBIFORM_OAUTH_STATE'
const OAUTH_STATE_MAX_AGE = ms('10m')
const OAUTH_TRANSACTION_TTL = '10m'

export interface OAuthTransaction {
  codeVerifier: string
  nonce: string
}

@Injectable()
export class AuthService {
    constructor(
        private readonly redisService: RedisService
    ) {}

    getDeviceId(req: any): string {
        return req.cookies?.[COOKIE_DEVICE_ID_NAME] || req.headers?.['x-device-id'] || nanoid()
    }

    async createOAuthState(req: any, res: any, deviceId: string): Promise<string> {
        const state = nanoid(32)
        const key = `oauth_state:${state}`

        await this.redisService.set({
            key,
            value: this.getDeviceId({
                ...req,
                headers: {
                    ...req.headers,
                    'x-device-id': deviceId
                }
            }),
            duration: '10m'
        })

        res.cookie(
            OAUTH_STATE_COOKIE_NAME,
            state,
            CookieOptionsFactory({
                httpOnly: true,
                maxAge: OAUTH_STATE_MAX_AGE,
                path: '/connect',
                sameSite: 'none',
                secure: true
            })
        )

        return state
    }

    async storeOAuthTransaction(state: string, transaction: OAuthTransaction): Promise<void> {
        if (
            helper.isEmpty(state) ||
            helper.isEmpty(transaction?.codeVerifier) ||
            helper.isEmpty(transaction?.nonce)
        ) {
            throw new BadRequestException('Invalid OAuth transaction')
        }

        await this.redisService.set({
            key: `oauth_transaction:${state}`,
            value: JSON.stringify(transaction),
            duration: OAUTH_TRANSACTION_TTL
        })
    }
}