import { Injectable } from '@nestjs/common'
import { InjectRedis } from '@svtslv/nestjs-ioredis'
import { Redis } from 'ioredis'

import { hs } from '@qubiform/utils'

interface BaseOptions {
  key: string
}

interface SetOptions extends BaseOptions {
  value: any
  duration: string
}

@Injectable()
export class RedisService {
    constructor(@InjectRedis() private readonly redis: Redis) {}

    public set({ key, value, duration }: SetOptions): Promise<any> {
        return this.redis.set(key, value, 'EX', hs(duration))
    }
}