import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PAYMENT_GATEWAY, type PaymentGateway } from './payment-gateway';

const EVERY_MS = 5 * 60_000;

@Injectable()
export class PaymentReconciler
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(PaymentReconciler.name);
  private timer?: ReturnType<typeof setInterval>;
  private busy = false;

  constructor(
    private readonly orders: OrdersService,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
  ) {}

  onApplicationBootstrap() {
    if (!this.gateway.enabled || process.env.PAYMENT_RECONCILER === 'off')
      return;
    this.timer = setInterval(() => void this.tick(), EVERY_MS);
  }

  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      const { checked, paid } = await this.orders.reconcileUnpaid();
      if (paid)
        this.logger.warn(
          `${paid} of ${checked} waiting online payments were paid without the guest coming back: now placed`,
        );
    } catch (error) {
      this.logger.error(`Payment check failed: ${(error as Error).message}`);
    } finally {
      this.busy = false;
    }
  }
}
