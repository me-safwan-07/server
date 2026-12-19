import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common'
import { FormBodyMiddleware, JsonBodyMiddleware, RawBodyMiddleware } from '@middleware'
import * as Controllers from './controller'
import { ThrottlerModule } from '@nestjs/throttler'
import { RedisModule } from '@svtslv/nestjs-ioredis'
import { hs } from '@qubiform/utils';
import { REDIS_URL } from '@environments'
import * as Services from './service'

@Module({
  imports: [
    RedisModule.forRoot({
      config: {
        url: REDIS_URL
      }
    })
  ],
  providers: [
    ...Object.values(Services)
  ],
  exports: [
    ...Object.values(Services)
  ]
})

class ServiceModule {}

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: hs('1m'),
        limit: 1000
      }
    ]),
    ServiceModule
  ],
  controllers: [...Object.values(Controllers)],
})

export class AppModule implements NestModule {
  public configure(consumer: MiddlewareConsumer): void {
    consumer
      // Stripe signs the exact bytes it sends, so webhooks need the unparsed body. Nest 10's
      // middleware matcher doesn't match `payment/(.*)`, which left req.body undefined.
      .apply(RawBodyMiddleware)
      .forRoutes({
        path: '/payment/*',
        method: RequestMethod.POST
      })
      .apply(FormBodyMiddleware)
      .forRoutes('{*path}')
      .apply(JsonBodyMiddleware)
      .forRoutes('{*path}')
  }
}
