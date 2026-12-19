// import { BadRequestException, Injectable, Logger } from '@nestjs/common';
// import * as crypto from 'crypto';
// import type { Transaction } from '@prisma/client';
// import { PrismaService } from 'src/prisma.service';
// import { PinService } from 'src/pin/pin.service';
// // import { YangaplugService, YangaplugReply } from 'src/yangaplug/yangaplug.service';
// import { TransactionsService } from 'src/transactions/transactions.service';
// import { PurchaseDataDto } from './dto/purchase-data.dto';
// import { sellingPrice } from './pricing';
// import { YangaplugReply, YangaplugService } from 'src/yangaplug/yangaplug.service';

// const MESSAGES: Record<string, string> = {
//   PENDING: 'Your data order is being processed. The final status will show shortly.',
//   SUCCESS: 'Data purchase successful.',
//   FAILED: 'The purchase failed and your wallet has been refunded.',
//   REVERSED: 'The purchase was reversed and your wallet has been refunded.',
// };

// @Injectable()
// export class DataService {
//   private readonly logger = new Logger(DataService.name);

//   constructor(
//     private prisma: PrismaService,
//     private pinService: PinService,
//     private yangaplug: YangaplugService,
//     private transactions: TransactionsService,
//   ) {}

//   /** Plans the user can buy. Prices are computed on the server. */
//   async listPlans(network?: string) {
//     const plans = await this.prisma.service.findMany({
//       where: {
//         provider: 'YANGAPLUG',
//         isActive: true,
//         costPrice: { gt: 0 },
//         ...(network ? { network: network.toUpperCase() } : {}),
//       },
//     });
//     return plans
//       .map((p) => ({
//         id: p.id,
//         name: p.name,
//         network: p.network,
//         validity: p.validity,
//         price: sellingPrice(p.costPrice),
//       }))
//       .sort((a, b) => a.price - b.price);
//   }

//   async purchase(userId: number, dto: PurchaseDataDto) {
//     // 1. the user proves it's them (locks after too many wrong tries)
//     await this.pinService.verify(userId, dto.pin);

//     // 2. same attempt sent twice (double tap, retry) -> return the first result
//     const key = `data:${userId}:${dto.idempotencyKey}`;
//     const existing = await this.prisma.transaction.findUnique({ where: { idempotencyKey: key } });
//     if (existing) return this.view(existing);

//     // 3. the plan and its price come from OUR database, never from the client
//     const plan = await this.prisma.service.findFirst({
//       where: { id: dto.planId, provider: 'YANGAPLUG', isActive: true },
//     });
//     if (!plan || plan.costPrice <= 0) throw new BadRequestException('This plan is not available');
//     const price = sellingPrice(plan.costPrice);

//     // 4. (no provider balance pre-check: Yangaplug has no balance endpoint.
//     //    If our Yangaplug wallet is too low, Yangaplug rejects the order with a 4xx,
//     //    which comes back as FAILED below and the user is refunded automatically.)

//     // 5. take the money and record the order in ONE database transaction.
//     //    The balance >= price condition is what stops two parallel requests overdrawing.
//     const reference = this.newReference();
//     let order: Transaction;
//     try {
//       order = await this.prisma.$transaction(async (db) => {
//         const debit = await db.totalUser.updateMany({
//           where: { id: userId, balance: { gte: price } },
//           data: { balance: { decrement: price } },
//         });
//         if (debit.count === 0) throw new BadRequestException('Insufficient wallet balance');

//         return db.transaction.create({
//           data: {
//             amount: price,
//             type: 'DATA',
//             provider: 'YANGAPLUG',
//             providerRef: reference,
//             idempotencyKey: key,
//             status: 'PENDING',
//             description: `${plan.name} for ${dto.phone}`,
//             itemsPurchased: plan.name,
//             dayPurchased: new Date(),
//             itemsTime: new Date(),
//             meta: {
//               phone: dto.phone,
//               servicePlanId: plan.id,
//               yangaplugPlanId: plan.code,
//               network: plan.network,
//               costPrice: plan.costPrice,
//             },
//             userId,
//           },
//         });
//       });
//     } catch (err: any) {
//       if (err?.code === 'P2002') {
//         // two identical requests raced; the unique key caught the second one
//         const dup = await this.prisma.transaction.findUnique({ where: { idempotencyKey: key } });
//         if (dup) return this.view(dup);
//       }
//       throw err;
//     }

//     // 6. ask Yangaplug. buyData() never throws for provider/network trouble: a timeout or 5xx
//     //    comes back as PENDING (we do NOT refund, the order may still have gone through) and is
//     //    resolved by the webhook / reconciliation job. Only a clear 4xx rejection is FAILED.
//     let reply: YangaplugReply | null = null;
//     try {
//       reply = await this.yangaplug.buyData({ planId: plan.code, phone: dto.phone, reference });
//     } catch (err: any) {
//       this.logger.warn(`Yangaplug call crashed for ${reference}: ${err?.message}`);
//     }

//     if (reply) {
//       if (reply.outcome === 'FAILED') {
//         this.logger.error(`Yangaplug rejected ${reference}: HTTP ${reply.httpStatus} ${reply.message}`);
//       }
//       if (reply.outcome === 'SUCCESS' || reply.outcome === 'FAILED') {
//         await this.transactions.settle(reference, reply.outcome);
//       }
//       // outcome === 'PENDING': normal, the webhook / reconciliation will finish it
//     }

//     const latest = await this.prisma.transaction.findUnique({ where: { id: order.id } });
//     return this.view(latest ?? order);
//   }

//   private view(t: Transaction) {
//     return {
//       id: t.id,
//       reference: t.providerRef,
//       status: t.status,
//       amount: t.amount,
//       plan: t.itemsPurchased,
//       phone: (t.meta as any)?.phone ?? null,
//       message: MESSAGES[t.status] ?? '',
//     };
//   }

//   private newReference(): string {
//     const d = new Date();
//     const pad = (n: number) => String(n).padStart(2, '0');
//     const ts = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;
//     return `${ts}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
//   }
// }




import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import * as crypto from 'crypto';
import type { Transaction } from '@prisma/client';
import { PrismaService } from 'src/prisma.service';
import { PinService } from 'src/pin/pin.service';
import { TransactionsService } from 'src/transactions/transactions.service';
import { PurchaseDataDto } from './dto/purchase-data.dto';
import { sellingPrice } from './pricing';
import { DataProviderService, ProviderReply } from './data-provider.service';

const MESSAGES: Record<string, string> = {
  PENDING: 'Your data order is being processed. The final status will show shortly.',
  SUCCESS: 'Data purchase successful.',
  FAILED: 'The purchase failed and your wallet has been refunded.',
  REVERSED: 'The purchase was reversed and your wallet has been refunded.',
};

@Injectable()
export class DataService {
  private readonly logger = new Logger(DataService.name);

  constructor(
    private prisma: PrismaService,
    private pinService: PinService,
    private providers: DataProviderService,
    private transactions: TransactionsService,
  ) {}

  /** Plans the user can buy, from the ACTIVE provider only. Prices are computed on the server. */
  async listPlans(network?: string) {
    const provider = await this.providers.getActive();
    const plans = await this.prisma.service.findMany({
      where: {
        provider,
        isActive: true,
        costPrice: { gt: 0 },
        ...(network ? { network: network.toUpperCase() } : {}),
      },
    });
    return plans
      .map((p) => ({
        id: p.id,
        name: p.name,
        network: p.network,
        validity: p.validity,
        price: sellingPrice(p.costPrice),
      }))
      .sort((a, b) => a.price - b.price);
  }

  async purchase(userId: number, dto: PurchaseDataDto) {
    // 1. the user proves it's them (locks after too many wrong tries)
    await this.pinService.verify(userId, dto.pin);

    // 2. same attempt sent twice (double tap, retry) -> return the first result,
    //    even if the admin switched provider in between
    const key = `data:${userId}:${dto.idempotencyKey}`;
    const existing = await this.prisma.transaction.findUnique({ where: { idempotencyKey: key } });
    if (existing) return this.view(existing);

    // 3. which provider is live right now
    const provider = await this.providers.getActive();
    const adapter = this.providers.adapter(provider);

    // 4. the plan and its price come from OUR database, never from the client,
    //    and the plan must belong to the active provider
    const plan = await this.prisma.service.findFirst({
      where: { id: dto.planId, provider, isActive: true },
    });
    if (!plan || plan.costPrice <= 0) {
      // the customer picked a plan that belonged to the other provider (admin just switched)
      const elsewhere = await this.prisma.service.findFirst({
        where: { id: dto.planId, provider: { not: provider } },
        select: { id: true },
      });
      if (elsewhere) {
        throw new BadRequestException({
          message: 'Data plans were just updated. Please choose your plan again.',
          code: 'PLANS_CHANGED',
        });
      }
      throw new BadRequestException('This plan is not available');
    }
    const price = sellingPrice(plan.costPrice);

    // 5. never take money if the server can't talk to the provider at all
    if (!adapter.isConfigured()) {
      this.logger.error(`${adapter.label} is active but its API keys are not set on the server`);
      throw new ServiceUnavailableException('Data purchase is temporarily unavailable. Please try again later.');
    }

    // 6. is the provider wallet able to pay? (null = can't be read, or the provider has no balance endpoint)
    const providerBalance = await adapter.getBalance().catch(() => null);
    if (providerBalance !== null && providerBalance < plan.costPrice) {
      this.logger.error(`${adapter.label} wallet too low (${providerBalance}) for plan ${plan.code}. Top it up.`);
      throw new ServiceUnavailableException('Data purchase is temporarily unavailable. Please try again later.');
    }

    // 7. take the money and record the order in ONE database transaction.
    //    The balance >= price condition is what stops two parallel requests overdrawing.
    const reference = this.newReference();
    let order: Transaction;
    try {
      order = await this.prisma.$transaction(async (db) => {
        const debit = await db.totalUser.updateMany({
          where: { id: userId, balance: { gte: price } },
          data: { balance: { decrement: price } },
        });
        if (debit.count === 0) throw new BadRequestException('Insufficient wallet balance');

        return db.transaction.create({
          data: {
            amount: price,
            type: 'DATA',
            provider, // remembered, so requery / webhook / refund always go to the provider that took the order
            providerRef: reference,
            idempotencyKey: key,
            status: 'PENDING',
            description: `${plan.name} for ${dto.phone}`,
            itemsPurchased: plan.name,
            dayPurchased: new Date(),
            itemsTime: new Date(),
            meta: {
              phone: dto.phone,
              servicePlanId: plan.id,
              providerPlanId: plan.code,
              network: plan.network,
              costPrice: plan.costPrice,
            },
            userId,
          },
        });
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        // two identical requests raced; the unique key caught the second one
        const dup = await this.prisma.transaction.findUnique({ where: { idempotencyKey: key } });
        if (dup) return this.view(dup);
      }
      throw err;
    }

    // 8. ask the provider. Timeouts and unclear replies come back as PENDING:
    //    we do NOT refund (the order may still have gone through) and we NEVER retry
    //    on the other provider. The webhook / reconciliation job resolves it.
    let reply: ProviderReply | null = null;
    try {
      reply = await adapter.buyData({ planId: plan.code, phone: dto.phone, reference });
    } catch (err: any) {
      this.logger.warn(`${adapter.label} call crashed for ${reference}: ${err?.message}`);
    }

    if (reply) {
      if (reply.outcome === 'FAILED') {
        this.logger.error(`${adapter.label} rejected ${reference}: ${reply.message}`);
      }
      if (reply.outcome === 'SUCCESS' || reply.outcome === 'FAILED' || reply.outcome === 'REVERSED') {
        await this.transactions.settle(reference, reply.outcome);
      }
      // outcome === 'PENDING': normal, the webhook / reconciliation will finish it
    }

    const latest = await this.prisma.transaction.findUnique({ where: { id: order.id } });
    return this.view(latest ?? order);
  }

  private view(t: Transaction) {
    return {
      id: t.id,
      reference: t.providerRef,
      status: t.status,
      amount: t.amount,
      plan: t.itemsPurchased,
      phone: (t.meta as any)?.phone ?? null,
      message: MESSAGES[t.status] ?? '',
    };
  }

  private newReference(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const ts = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;
    return `${ts}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }
}