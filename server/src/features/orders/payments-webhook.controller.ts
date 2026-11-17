import {
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Logger,
  NotFoundException,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { OrdersService } from './orders.service';
import { PAYMENT_GATEWAY, type PaymentGateway } from './payment-gateway';

@Controller('payments')
export class PaymentsWebhookController {
  private readonly logger = new Logger(PaymentsWebhookController.name);

  constructor(
    private readonly orders: OrdersService,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
  ) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 300, ttl: 60_000 } })
  webhook(@Req() req: RawBodyRequest<Request>) {
    if (!this.gateway.enabled || !this.gateway.paymentIdFromWebhook)
      throw new NotFoundException();

    const paymentId = this.gateway.paymentIdFromWebhook({
      headers: req.headers,
      rawBody: req.rawBody ?? Buffer.alloc(0),
      body: req.body as unknown,
    });
    if (!paymentId) {
      this.logger.warn(
        'Payment webhook refused: bad signature or unknown event',
      );
      throw new UnauthorizedException();
    }

    void this.orders
      .handlePaymentEvent(paymentId)
      .catch((error: Error) =>
        this.logger.error(
          `Payment webhook for ${paymentId} failed: ${error.message}`,
        ),
      );
    return { received: true };
  }
}
