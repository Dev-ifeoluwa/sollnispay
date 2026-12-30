// import { Injectable, Logger } from '@nestjs/common';
// import { PrismaService } from 'src/prisma.service';
// import { outcomeFromCode, SabussService } from 'src/sabuss/sabuss.service';
// import { YangaplugService } from 'src/yangaplug/yangaplug.service';
// // import { SabussService, outcomeFromCode } from 'src/sabuss/sabuss.service';
// // import { YangaplugService } from 'src/yangaplug/yangaplug.service';

// export type DataProviderId = 'SABUSS' | 'YANGAPLUG';
// export const DATA_PROVIDERS: DataProviderId[] = ['YANGAPLUG', 'SABUSS'];

// export type ProviderOutcome = 'SUCCESS' | 'PENDING' | 'FAILED' | 'REVERSED';

// /** The one reply shape the rest of the app understands, whichever provider answered. */
// export interface ProviderReply {
//   outcome: ProviderOutcome;
//   message: string | null;
//   reference: string | null;
// }

// export interface DataProviderAdapter {
//   id: DataProviderId;
//   label: string;
//   /** false when the API keys are missing on the server */
//   isConfigured(): boolean;
//   /** Never throws for provider/network trouble. Timeouts come back as PENDING. */
//   buyData(p: { planId: string; phone: string; reference: string }): Promise<ProviderReply>;
//   /** Never throws for provider/network trouble. Unknown or unreachable stays PENDING. */
//   query(reference: string): Promise<ProviderReply>;
//   /** Provider wallet balance, or null when the provider has no balance endpoint / it can't be read. */
//   getBalance(): Promise<number | null>;
// }

// const SETTING_KEY = 'data_provider';
// const YANGAPLUG_BALANCE_KEY = 'yangaplug_balance';
// const DEFAULT_PROVIDER: DataProviderId = 'YANGAPLUG'; // what runs today, before anyone switches
// const CACHE_MS = 5_000;

// @Injectable()
// export class DataProviderService {
//   private readonly logger = new Logger(DataProviderService.name);
//   private cache: { value: DataProviderId; at: number } | null = null;

//   constructor(
//     private prisma: PrismaService,
//     private sabuss: SabussService,
//     private yangaplug: YangaplugService,
//   ) {}

//   // ---------- which provider is active ----------

//   async getActive(): Promise<DataProviderId> {
//     const now = Date.now();
//     if (this.cache && now - this.cache.at < CACHE_MS) return this.cache.value;

//     const row = await this.prisma.appSetting.findUnique({ where: { key: SETTING_KEY } });
//     const value: DataProviderId = row?.value === 'SABUSS' || row?.value === 'YANGAPLUG' ? row.value : DEFAULT_PROVIDER;
//     this.cache = { value, at: now };
//     return value;
//   }

//   async setActive(provider: DataProviderId, adminId: number): Promise<void> {
//     await this.prisma.appSetting.upsert({
//       where: { key: SETTING_KEY },
//       create: { key: SETTING_KEY, value: provider, updatedBy: adminId },
//       update: { value: provider, updatedBy: adminId },
//     });
//     this.cache = { value: provider, at: Date.now() };
//     this.logger.log(`Data provider switched to ${provider} by admin ${adminId}`);
//   }

//   async getChangedAt(): Promise<Date | null> {
//     const row = await this.prisma.appSetting.findUnique({ where: { key: SETTING_KEY } });
//     return row?.updatedAt ?? null;
//   }

//   /** Yangaplug has no balance endpoint, so we keep the balance from its last order reply. */
//   async getYangaplugLastBalance(): Promise<{ value: number; at: Date } | null> {
//     const row = await this.prisma.appSetting.findUnique({ where: { key: YANGAPLUG_BALANCE_KEY } });
//     const n = row ? Number(row.value) : NaN;
//     return row && Number.isFinite(n) ? { value: n, at: row.updatedAt } : null;
//   }

//   // private rememberYangaplugBalance(n: number | null) {
//   //   if (n === null || !Number.isFinite(n)) return;
//   //   this.prisma.appSetting
//   //     .upsert({
//   //       where: { key: YANGAPLUG_BALANCE_KEY },
//   //       create: { key: YANGAPLUG_BALANCE_KEY, value: String(n) },
//   //       update: { value: String(n) },
//   //     })
//   //     .catch((err: any) => this.logger.warn(`Could not store Yangaplug balance: ${err?.message}`));
//   // }

//   private balanceQueue: Promise<void> = Promise.resolve();

//   trackYangaplugBalance(n: number | null | undefined, reference: string, failed = false) {
//     if (n == null || !Number.isFinite(n)) return;
//     this.balanceQueue = this.balanceQueue
//       .then(() => this.saveBalance(n, reference, failed))
//       .catch((err: any) => this.logger.warn(`Could not store Yangaplug balance: ${err?.message}`));
//   }

//   private async saveBalance(n: number, reference: string, failed: boolean) {
//     const prev = await this.getYangaplugLastBalance();
//     if (prev) {
//       const order = await this.prisma.transaction.findFirst({ where: { providerRef: reference } });
//       const cost = failed ? 0 : Number((order?.meta as any)?.costPrice ?? order?.amount ?? 0);
//       const manual = await this.prisma.apiFunding.aggregate({
//         where: { source: 'MANUAL', createdAt: { gt: prev.at } },
//         _sum: { amountSent: true, fee: true },
//       });
//       const expected = prev.value + (manual._sum.amountSent ?? 0) - (manual._sum.fee ?? 0) - cost;
//       const deposit = Math.round((n - expected) * 100) / 100;
//       if (deposit >= 100) {
//         await this.prisma.apiFunding.create({ data: { provider: 'YANGAPLUG', amountSent: deposit, source: 'AUTO' } });
//       }
//     }
//     await this.prisma.appSetting.upsert({
//       where: { key: YANGAPLUG_BALANCE_KEY },
//       create: { key: YANGAPLUG_BALANCE_KEY, value: String(n) },
//       update: { value: String(n) },
//     });
//   }
      

//   // ---------- adapters ----------

//   adapter(id: DataProviderId): DataProviderAdapter {
//     return id === 'SABUSS' ? this.sabussAdapter : this.yangaplugAdapter;
//   }

//   private sabussAdapter: DataProviderAdapter = {
//     id: 'SABUSS',
//     label: 'Sabuss',
//     isConfigured: () => !!process.env.SABUSS_API_KEY && !!process.env.SABUSS_PIN,

//     buyData: async (p) => {
//       try {
//         const r = await this.sabuss.buyData(p);
//         const outcome = outcomeFromCode(r.code);
//         if (!outcome) {
//           this.logger.warn(`Unrecognised Sabuss reply for ${p.reference}: code=${r.code} response=${r.response}`);
//         }
//         return { outcome: outcome ?? 'PENDING', message: r.response ?? r.status, reference: r.reference };
//       } catch (err: any) {
//         // No answer: the order may still have gone through, so never treat it as failed.
//         this.logger.warn(`No answer from Sabuss for ${p.reference}: ${err?.message}`);
//         return { outcome: 'PENDING', message: err?.message ?? null, reference: p.reference };
//       }
//     },

//     query: async (reference) => {
//       try {
//         const r = await this.sabuss.query(reference);
//         return { outcome: outcomeFromCode(r.code) ?? 'PENDING', message: r.response ?? r.status, reference: r.reference };
//       } catch (err: any) {
//         this.logger.warn(`Sabuss query ${reference} failed: ${err?.message}`);
//         return { outcome: 'PENDING', message: err?.message ?? null, reference };
//       }
//     },

//     getBalance: () => this.sabuss.getBalance(),
//   };

//   private yangaplugAdapter: DataProviderAdapter = {
//     id: 'YANGAPLUG',
//     label: 'Yangaplug',
//     isConfigured: () => !!process.env.YANGAPLUG_SECRET_KEY,

//     buyData: async (p) => {
//       try {
//         const r = await this.yangaplug.buyData(p);
//         this.rememberYangaplugBalance(r.balanceAfter);
//         return { outcome: r.outcome, message: r.message, reference: r.reference };
//       } catch (err: any) {
//         this.logger.warn(`Yangaplug call crashed for ${p.reference}: ${err?.message}`);
//         return { outcome: 'PENDING', message: err?.message ?? null, reference: p.reference };
//       }
//     },

//     query: async (reference) => {
//       try {
//         const r = await this.yangaplug.query(reference);
//         this.rememberYangaplugBalance(r.balanceAfter);
//         return { outcome: r.outcome, message: r.message, reference: r.reference };
//       } catch (err: any) {
//         this.logger.warn(`Yangaplug requery ${reference} failed: ${err?.message}`);
//         return { outcome: 'PENDING', message: err?.message ?? null, reference };
//       }
//     },

//     getBalance: async () => null, // Yangaplug has no balance endpoint
//   };
// }






import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { outcomeFromCode, SabussService } from 'src/sabuss/sabuss.service';
import { YangaplugService } from 'src/yangaplug/yangaplug.service';

export type DataProviderId = 'SABUSS' | 'YANGAPLUG';
export const DATA_PROVIDERS: DataProviderId[] = ['YANGAPLUG', 'SABUSS'];

export type ProviderOutcome = 'SUCCESS' | 'PENDING' | 'FAILED' | 'REVERSED';

/** The one reply shape the rest of the app understands, whichever provider answered. */
export interface ProviderReply {
  outcome: ProviderOutcome;
  message: string | null;
  reference: string | null;
}

export interface DataProviderAdapter {
  id: DataProviderId;
  label: string;
  /** false when the API keys are missing on the server */
  isConfigured(): boolean;
  /** Never throws for provider/network trouble. Timeouts come back as PENDING. */
  buyData(p: { planId: string; phone: string; reference: string }): Promise<ProviderReply>;
  /** Never throws for provider/network trouble. Unknown or unreachable stays PENDING. */
  query(reference: string): Promise<ProviderReply>;
  /** Provider wallet balance, or null when the provider has no balance endpoint / it can't be read. */
  getBalance(): Promise<number | null>;
}

const SETTING_KEY = 'data_provider';
const YANGAPLUG_BALANCE_KEY = 'yangaplug_balance';
const DEFAULT_PROVIDER: DataProviderId = 'YANGAPLUG'; // what runs today, before anyone switches
const CACHE_MS = 5_000;

@Injectable()
export class DataProviderService {
  private readonly logger = new Logger(DataProviderService.name);
  private cache: { value: DataProviderId; at: number } | null = null;
  private balanceQueue: Promise<void> = Promise.resolve();

  constructor(
    private prisma: PrismaService,
    private sabuss: SabussService,
    private yangaplug: YangaplugService,
  ) {}

  // ---------- which provider is active ----------

  async getActive(): Promise<DataProviderId> {
    const now = Date.now();
    if (this.cache && now - this.cache.at < CACHE_MS) return this.cache.value;

    const row = await this.prisma.appSetting.findUnique({ where: { key: SETTING_KEY } });
    const value: DataProviderId = row?.value === 'SABUSS' || row?.value === 'YANGAPLUG' ? row.value : DEFAULT_PROVIDER;
    this.cache = { value, at: now };
    return value;
  }

  async setActive(provider: DataProviderId, adminId: number): Promise<void> {
    await this.prisma.appSetting.upsert({
      where: { key: SETTING_KEY },
      create: { key: SETTING_KEY, value: provider, updatedBy: adminId },
      update: { value: provider, updatedBy: adminId },
    });
    this.cache = { value: provider, at: Date.now() };
    this.logger.log(`Data provider switched to ${provider} by admin ${adminId}`);
  }

  async getChangedAt(): Promise<Date | null> {
    const row = await this.prisma.appSetting.findUnique({ where: { key: SETTING_KEY } });
    return row?.updatedAt ?? null;
  }

  /** Yangaplug has no balance endpoint, so we keep the balance from its last order reply. */
  async getYangaplugLastBalance(): Promise<{ value: number; at: Date } | null> {
    const row = await this.prisma.appSetting.findUnique({ where: { key: YANGAPLUG_BALANCE_KEY } });
    const n = row ? Number(row.value) : NaN;
    return row && Number.isFinite(n) ? { value: n, at: row.updatedAt } : null;
  }

  /** Call after every Yangaplug purchase (data and airtime). Saves the balance and spots deposits. */
  trackYangaplugBalance(n: number | null | undefined, reference: string, failed = false) {
    if (n == null || !Number.isFinite(n)) return;
    this.balanceQueue = this.balanceQueue
      .then(() => this.saveBalance(n, reference, failed))
      .catch((err: any) => this.logger.warn(`Could not store Yangaplug balance: ${err?.message}`));
  }

  private async saveBalance(n: number, reference: string, failed: boolean) {
    const prev = await this.getYangaplugLastBalance();
    if (prev) {
      const order = await this.prisma.transaction.findFirst({ where: { providerRef: reference } });
      const cost = failed ? 0 : Number((order?.meta as any)?.costPrice ?? order?.amount ?? 0);
      const manual = await this.prisma.apiFunding.aggregate({
        where: { source: 'MANUAL', createdAt: { gt: prev.at } },
        _sum: { amountSent: true, fee: true },
      });
      const expected = prev.value + (manual._sum.amountSent ?? 0) - (manual._sum.fee ?? 0) - cost;
      const deposit = Math.round((n - expected) * 100) / 100;
      if (deposit >= 100) {
        await this.prisma.apiFunding.create({ data: { provider: 'YANGAPLUG', amountSent: deposit, source: 'AUTO' } });
      }
    }
    await this.prisma.appSetting.upsert({
      where: { key: YANGAPLUG_BALANCE_KEY },
      create: { key: YANGAPLUG_BALANCE_KEY, value: String(n) },
      update: { value: String(n) },
    });
  }

  // ---------- adapters ----------

  adapter(id: DataProviderId): DataProviderAdapter {
    return id === 'SABUSS' ? this.sabussAdapter : this.yangaplugAdapter;
  }

  private sabussAdapter: DataProviderAdapter = {
    id: 'SABUSS',
    label: 'Sabuss',
    isConfigured: () => !!process.env.SABUSS_API_KEY && !!process.env.SABUSS_PIN,

    buyData: async (p) => {
      try {
        const r = await this.sabuss.buyData(p);
        const outcome = outcomeFromCode(r.code);
        if (!outcome) {
          this.logger.warn(`Unrecognised Sabuss reply for ${p.reference}: code=${r.code} response=${r.response}`);
        }
        return { outcome: outcome ?? 'PENDING', message: r.response ?? r.status, reference: r.reference };
      } catch (err: any) {
        // No answer: the order may still have gone through, so never treat it as failed.
        this.logger.warn(`No answer from Sabuss for ${p.reference}: ${err?.message}`);
        return { outcome: 'PENDING', message: err?.message ?? null, reference: p.reference };
      }
    },

    query: async (reference) => {
      try {
        const r = await this.sabuss.query(reference);
        return { outcome: outcomeFromCode(r.code) ?? 'PENDING', message: r.response ?? r.status, reference: r.reference };
      } catch (err: any) {
        this.logger.warn(`Sabuss query ${reference} failed: ${err?.message}`);
        return { outcome: 'PENDING', message: err?.message ?? null, reference };
      }
    },

    getBalance: () => this.sabuss.getBalance(),
  };

  private yangaplugAdapter: DataProviderAdapter = {
    id: 'YANGAPLUG',
    label: 'Yangaplug',
    isConfigured: () => !!process.env.YANGAPLUG_SECRET_KEY,

    buyData: async (p) => {
      try {
        const r = await this.yangaplug.buyData(p);
        this.trackYangaplugBalance(r.balanceAfter, p.reference, r.outcome === 'FAILED');
        return { outcome: r.outcome, message: r.message, reference: r.reference };
      } catch (err: any) {
        this.logger.warn(`Yangaplug call crashed for ${p.reference}: ${err?.message}`);
        return { outcome: 'PENDING', message: err?.message ?? null, reference: p.reference };
      }
    },

    query: async (reference) => {
      try {
        const r = await this.yangaplug.query(reference);
        return { outcome: r.outcome, message: r.message, reference: r.reference };
      } catch (err: any) {
        this.logger.warn(`Yangaplug requery ${reference} failed: ${err?.message}`);
        return { outcome: 'PENDING', message: err?.message ?? null, reference };
      }
    },

    getBalance: async () => null, // Yangaplug has no balance endpoint
  };
}