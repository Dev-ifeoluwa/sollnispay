// import { Injectable, Logger } from '@nestjs/common';
// import { PrismaService } from 'src/prisma.service';
// import { YangaplugService } from 'src/yangaplug/yangaplug.service';
// import { TransactionsService } from 'src/transactions/transactions.service';

// /**
//  * One place that decides what really happened to an order:
//  * it asks Yangaplug directly (requery endpoint) and never trusts a webhook body.
//  * Used by both the webhook and the reconciliation job.
//  */
// @Injectable()
// export class SettlementService {
//   private readonly logger = new Logger(SettlementService.name);

//   constructor(
//     private prisma: PrismaService,
//     private yangaplug: YangaplugService,
//     private transactions: TransactionsService,
//   ) {}

//   async reconcile(reference: string): Promise<string | null> {
//     const order = await this.prisma.transaction.findFirst({
//       where: { providerRef: reference, provider: 'YANGAPLUG' },
//     });
//     if (!order) {
//       this.logger.warn(`Yangaplug reference ${reference} matches no order`);
//       return null;
//     }
//     // FAILED / REVERSED are final. PENDING and SUCCESS can still change.
//     if (order.status === 'FAILED' || order.status === 'REVERSED') return order.status;

//     const reply = await this.yangaplug.query(reference);
//     if (reply.reference && reply.reference !== reference) {
//       this.logger.warn(`Requery for ${reference} returned a different reference, ignoring`);
//       return null;
//     }

//     if (reply.outcome === 'SUCCESS' || reply.outcome === 'FAILED') {
//       const changed = await this.transactions.settle(reference, reply.outcome);
//       if (changed) this.logger.log(`Order ${reference} -> ${reply.outcome}`);
//     }
//     return reply.outcome;
//   }
// }




import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { TransactionsService } from 'src/transactions/transactions.service';
import { DataProviderId, DataProviderService } from './data-provider.service';

/**
 * One place that decides what really happened to an order:
 * it asks the provider that TOOK the order (order.provider, not whichever is active now)
 * and never trusts a webhook body. Used by both the webhooks and the reconciliation job.
 */
@Injectable()
export class SettlementService {
  private readonly logger = new Logger(SettlementService.name);

  constructor(
    private prisma: PrismaService,
    private providers: DataProviderService,
    private transactions: TransactionsService,
  ) {}

  async reconcile(reference: string): Promise<string | null> {
    const order = await this.prisma.transaction.findFirst({
      where: { providerRef: reference, provider: { in: ['SABUSS', 'YANGAPLUG'] } },
    });
    if (!order || !order.provider) {
      this.logger.warn(`Reference ${reference} matches no Sabuss/Yangaplug order`);
      return null;
    }
    // FAILED / REVERSED are final. PENDING and SUCCESS can still change.
    if (order.status === 'FAILED' || order.status === 'REVERSED') return order.status;

    const adapter = this.providers.adapter(order.provider as DataProviderId);
    const reply = await adapter.query(reference);
    if (reply.reference && reply.reference !== reference) {
      this.logger.warn(`${adapter.label} returned a different reference for ${reference}, ignoring`);
      return null;
    }

    if (reply.outcome === 'SUCCESS' || reply.outcome === 'FAILED' || reply.outcome === 'REVERSED') {
      const changed = await this.transactions.settle(reference, reply.outcome);
      if (changed) this.logger.log(`Order ${reference} (${adapter.label}) -> ${reply.outcome}`);
    }
    return reply.outcome;
  }
}