import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { corsOrigin } from '@config';
import { 
  TRUST_PROXY, 
  VIEW_DIR,
  APP_RATE_LIMIT,
  APP_LISTEN_PORT,
  APP_LISTEN_HOSTNAME,
} from '@environments';
import { Logger, hbs } from '@utils'
import { ms } from '@qubiform/utils'

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });

  app.use('/api/v1', bodyParser.json({ limit: '1mb' }))

  app.useGlobalPipes(
    new ValidationPipe({
      forbidUnknownValues: false,
    })
  )

  // TODO: Add global filters for error handling and logging
  // Catch all exceptions
  // app.useGlobalFilters(new AllExceptionsFilter)

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  })

  // Enable cookie
  app.use(cookieParser())

  app.set('trust proxy', TRUST_PROXY)


  // Template rendering
  app.engine('html', hbs.__express)
  app.setBaseViewsDir(VIEW_DIR)
  app.setViewEngine('html')

  // APP_RATE_LIMIT (default 1000) requests per minute
  app.use(
    rateLimit({
      headers: false,
      windowMs: ms('1m'),
      max: APP_RATE_LIMIT,
    })
  )

  // Security
  app.use(
    helmet({
      // see https://github.com/helmetjs/helmet#reference
      frameguard: false,
      contentSecurityPolicy: false,
      dnsPrefetchControl: false,
      referrerPolicy: false
    })
  )

  await app.listen(APP_LISTEN_PORT, APP_LISTEN_HOSTNAME, () => {
    Logger.info(
      `Server is running on http://${APP_LISTEN_HOSTNAME}:${APP_LISTEN_PORT}`,
      'NestApplication'
    )
  })
}
void bootstrap();
