


// import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
// import { Cron } from '@nestjs/schedule';
// import { PrismaService } from 'src/prisma.service';
// import { YangaplugService } from 'src/yangaplug/yangaplug.service';
// import { parseYangaplugPlan, sellingPrice } from './pricing';

// /** Keeps the Service table in step with Yangaplug's data plans and prices. */
// @Injectable()
// export class PlanSyncService implements OnApplicationBootstrap {
//   private readonly logger = new Logger(PlanSyncService.name);

//   constructor(private prisma: PrismaService, private yangaplug: YangaplugService) {}

//   // Refresh on every start (not awaited, so startup is never delayed).
//   // This also applies any fix to how plan names are read, without waiting for 3am.
//   onApplicationBootstrap() {
//     this.sync().catch((err: any) => this.logger.warn(`Initial plan sync skipped: ${err?.message}`));
//   }

//   @Cron('0 3 * * *') // every day at 3am
//   async daily() {
//     try {
//       await this.sync();
//     } catch (err: any) {
//       this.logger.error(`Plan sync failed: ${err?.message}`);
//     }
//   }

//   async sync() {
//     const plans = await this.yangaplug.getPlans(); // every active data network
//     if (plans.length === 0) {
//       this.logger.warn('Yangaplug returned no plans, leaving the table unchanged');
//       return { synced: 0, skipped: 0 };
//     }

//     let synced = 0;
//     let skipped = 0;
//     let noValidity = 0;
//     const unknownBillers = new Set<string>();

//     for (const p of plans) {
//       const parsed = parseYangaplugPlan(p.billerCode, p.name);
//       if (!parsed || !(p.amount > 0)) {
//         if (!parsed) unknownBillers.add(p.billerCode);
//         skipped++; // unsupported network or a bad price
//         continue;
//       }
//       if (!parsed.validity) {
//         noValidity++;
//         this.logger.warn(`No validity found in plan name: "${p.name}"`);
//       }
//       await this.prisma.service.upsert({
//         where: { provider_code: { provider: 'YANGAPLUG', code: p.planId } },
//         create: {
//           name: p.name,
//           type: `${parsed.network}_DATA`,
//           code: p.planId,
//           provider: 'YANGAPLUG',
//           network: parsed.network,
//           validity: parsed.validity,
//           costPrice: p.amount,
//           price: sellingPrice(p.amount),
//         },
//         // isActive is left alone on purpose, so plans you switched off stay off
//         update: {
//           name: p.name,
//           network: parsed.network,
//           validity: parsed.validity,
//           costPrice: p.amount,
//           price: sellingPrice(p.amount),
//         },
//       });
//       synced++;
//     }

//     if (unknownBillers.size > 0) {
//       this.logger.warn(`Skipped plans from unrecognised billers: ${[...unknownBillers].join(', ')}`);
//     }
//     this.logger.log(`Yangaplug plan sync: ${synced} synced, ${skipped} skipped, ${noValidity} without a validity`);
//     return { synced, skipped };
//   }
// }




import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma.service';
import { SabussService } from 'src/sabuss/sabuss.service';
import { YangaplugService } from 'src/yangaplug/yangaplug.service';
import { DATA_PROVIDERS, DataProviderId, DataProviderService } from './data-provider.service';
import { parseSabussPlan, parseYangaplugPlan, sellingPrice } from './pricing';

export type SyncResult = { synced: number; skipped: number };

/**
 * Keeps the Service table in step with BOTH providers' data plans and prices,
 * so the plans of the standby provider are already there when you switch.
 */
@Injectable()
export class PlanSyncService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PlanSyncService.name);

  constructor(
    private prisma: PrismaService,
    private providers: DataProviderService,
    private sabuss: SabussService,
    private yangaplug: YangaplugService,
  ) {}

  // Refresh on every start (not awaited, so startup is never delayed).
  onApplicationBootstrap() {
    void this.syncAllSafely();
  }

  @Cron('0 3 * * *') // every day at 3am
  async daily() {
    await this.syncAllSafely();
  }

  /** Providers whose API keys are not set are skipped quietly, one failure never stops the other. */
  private async syncAllSafely() {
    for (const id of DATA_PROVIDERS) {
      const adapter = this.providers.adapter(id);
      if (!adapter.isConfigured()) {
        this.logger.log(`${adapter.label} plan sync skipped: API keys not set`);
        continue;
      }
      try {
        await this.sync(id);
      } catch (err: any) {
        this.logger.error(`${adapter.label} plan sync failed: ${err?.message}`);
      }
    }
  }

  /** Throws when the provider is not configured or can't be reached. */
  async sync(provider: DataProviderId): Promise<SyncResult> {
    const adapter = this.providers.adapter(provider);
    if (!adapter.isConfigured()) {
      throw new Error(`${adapter.label} API keys are not set on the server`);
    }
    return provider === 'SABUSS' ? this.syncSabuss() : this.syncYangaplug();
  }

  // ---------- Sabuss ----------

  private async syncSabuss(): Promise<SyncResult> {
    const plans = await this.sabuss.getPlans('data');
    if (plans.length === 0) {
      this.logger.warn('Sabuss returned no plans, leaving the table unchanged');
      return { synced: 0, skipped: 0 };
    }

    let synced = 0;
    let skipped = 0;
    for (const p of plans) {
      const parsed = parseSabussPlan(p.name);
      if (!parsed || !(p.amount > 0)) {
        skipped++; // unsupported network (Smile, Freedom...) or a bad price
        continue;
      }
      await this.prisma.service.upsert({
        where: { provider_code: { provider: 'SABUSS', code: p.planId } },
        create: {
          name: p.name,
          type: `${parsed.network}_DATA`,
          code: p.planId,
          provider: 'SABUSS',
          network: parsed.network,
          validity: parsed.validity,
          costPrice: p.amount,
          price: sellingPrice(p.amount),
        },
        // isActive is left alone on purpose, so plans you switched off stay off
        update: {
          name: p.name,
          network: parsed.network,
          validity: parsed.validity,
          costPrice: p.amount,
          price: sellingPrice(p.amount),
        },
      });
      synced++;
    }
    this.logger.log(`Sabuss plan sync: ${synced} synced, ${skipped} skipped`);
    return { synced, skipped };
  }

  // ---------- Yangaplug ----------

  private async syncYangaplug(): Promise<SyncResult> {
    const plans = await this.yangaplug.getPlans(); // every active data network
    if (plans.length === 0) {
      this.logger.warn('Yangaplug returned no plans, leaving the table unchanged');
      return { synced: 0, skipped: 0 };
    }

    let synced = 0;
    let skipped = 0;
    let noValidity = 0;
    const unknownBillers = new Set<string>();

    for (const p of plans) {
      const parsed = parseYangaplugPlan(p.billerCode, p.name);
      if (!parsed || !(p.amount > 0)) {
        if (!parsed) unknownBillers.add(p.billerCode);
        skipped++; // unsupported network or a bad price
        continue;
      }
      if (!parsed.validity) {
        noValidity++;
        this.logger.warn(`No validity found in plan name: "${p.name}"`);
      }
      await this.prisma.service.upsert({
        where: { provider_code: { provider: 'YANGAPLUG', code: p.planId } },
        create: {
          name: p.name,
          type: `${parsed.network}_DATA`,
          code: p.planId,
          provider: 'YANGAPLUG',
          network: parsed.network,
          validity: parsed.validity,
          costPrice: p.amount,
          price: sellingPrice(p.amount),
        },
        // isActive is left alone on purpose, so plans you switched off stay off
        update: {
          name: p.name,
          network: parsed.network,
          validity: parsed.validity,
          costPrice: p.amount,
          price: sellingPrice(p.amount),
        },
      });
      synced++;
    }

    if (unknownBillers.size > 0) {
      this.logger.warn(`Skipped plans from unrecognised billers: ${[...unknownBillers].join(', ')}`);
    }
    this.logger.log(`Yangaplug plan sync: ${synced} synced, ${skipped} skipped, ${noValidity} without a validity`);
    return { synced, skipped };
  }
}