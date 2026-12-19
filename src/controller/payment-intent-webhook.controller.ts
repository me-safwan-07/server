import { STRIPE_CONNECT_SECRET_KEY } from '@environments'
import { BadRequestException, Controller, Headers, Post, Req } from '@nestjs/common'
import { Logger } from '@utils'
import { PaymentService } from 'src/service/payment.service'
import { helper } from '@qubiform/utils'

@Controller()
export class PaymentIntentWebhookController {
    private readonly logger = new Logger(PaymentIntentWebhookController.name)

    constructor(
        private readonly paymentService: PaymentService,
    ) {}

    @Post('/payment/intent/webhook')
    async webhook(@Headers('stripe-signature') signature: string, @Req() req: any) {
        let event: any

        try {
            event = this.paymentService.constructEvent(req.body, signature, STRIPE_CONNECT_SECRET_KEY)
        } catch {
            throw new BadRequestException('Invalid signature')
        }

        if (event.type === 'payment_intent.succeeded') {
            return await this
        }
    }

    private _skip(paymentIntentId: string, reason: string) {
        this.logger.warn(`Ignoring payment_intent ${paymentIntentId}: ${reason}`)

        return 'success'
    }

    private async _paymentIntentSucceeded(object: any, stripeAccountId?: string) {
        const { id: paymentIntentId, metadata } = object

        if (helper.isEmpty(metadata) || helper.isEmpty(metadata.submissionId)) {
            return this._skip(paymentIntentId, `no submission in its metadata`)
        }

        const { submissioinId, fieldId } = metadata
        const submission = await this.sub
    }
}