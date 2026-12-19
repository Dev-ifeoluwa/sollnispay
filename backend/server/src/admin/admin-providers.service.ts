import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { DATA_PROVIDERS, DataProviderId, DataProviderService } from 'src/data/data-provider.service';
import { PlanSyncService } from 'src/data/plan-sync.service';
import { AuditService } from './audit.service';

function parseProvider(raw: unknown): DataProviderId {
  const id = String(raw ?? '').toUpperCase() as DataProviderId;
  if (!DATA_PROVIDERS.includes(id)) throw new BadRequestException('Unknown provider');
  return id;
}

@Injectable()
export class AdminProvidersService {
  constructor(
    private prisma: PrismaService,
    private providers: DataProviderService,
    private planSync: PlanSyncService,
    private audit: AuditService,
  ) {}

  async overview() {
    const [active, changedAt] = await Promise.all([this.providers.getActive(), this.providers.getChangedAt()]);

    const rows = await Promise.all(
      DATA_PROVIDERS.map(async (id) => {
        const adapter = this.providers.adapter(id);
        const [activePlans, lastSync, balance] = await Promise.all([
          this.prisma.service.count({ where: { provider: id, isActive: true, costPrice: { gt: 0 } } }),
          this.prisma.service.aggregate({ where: { provider: id }, _max: { updatedAt: true } }),
          this.balanceOf(id),
        ]);
        return {
          id,
          label: adapter.label,
          configured: adapter.isConfigured(),
          activePlans,
          lastSyncedAt: lastSync._max.updatedAt,
          balance,
        };
      }),
    );

    return { active, changedAt, providers: rows };
  }

  /** Sabuss: live wallet balance. Yangaplug: the balance from its last order reply (it has no balance endpoint). */
  private async balanceOf(id: DataProviderId): Promise<{ value: number; live: boolean; at: Date | null } | null> {
    if (id === 'SABUSS') {
      if (!this.providers.adapter('SABUSS').isConfigured()) return null;
      const value = await this.providers.adapter('SABUSS').getBalance().catch(() => null);
      return value === null ? null : { value, live: true, at: null };
    }
    const last = await this.providers.getYangaplugLastBalance();
    return last ? { value: last.value, live: false, at: last.at } : null;
  }

  async switchProvider(admin: { id: number }, ip: string | undefined, rawProvider: unknown, reason?: string) {
    const target = parseProvider(rawProvider);
    const before = await this.providers.getActive();
    if (before === target) return this.overview(); // already active, nothing to do

    const adapter = this.providers.adapter(target);
    if (!adapter.isConfigured()) {
      throw new BadRequestException(`${adapter.label} is not set up on the server yet (API key missing). Provider not changed.`);
    }

    // Refresh the target's plans first. This also proves the keys work and the provider is reachable.
    try {
      await this.planSync.sync(target);
    } catch (err: any) {
      throw new ServiceUnavailableException(
        `Could not load ${adapter.label} plans (${err?.message ?? 'unknown error'}). Provider not changed.`,
      );
    }
    const available = await this.prisma.service.count({
      where: { provider: target, isActive: true, costPrice: { gt: 0 } },
    });
    if (available === 0) {
      throw new BadRequestException(`${adapter.label} has no active plans to sell. Provider not changed.`);
    }

    await this.providers.setActive(target, admin.id);
    await this.audit.log({
      adminId: admin.id,
      action: 'DATA_PROVIDER_SWITCH',
      targetType: 'AppSetting',
      targetId: 'data_provider',
      before: { provider: before },
      after: { provider: target },
      reason: reason?.trim() || undefined,
      ip,
    });

    return this.overview();
  }

  async syncPlans(rawProvider: unknown) {
    const target = parseProvider(rawProvider);
    const adapter = this.providers.adapter(target);
    if (!adapter.isConfigured()) {
      throw new BadRequestException(`${adapter.label} is not set up on the server yet (API key missing).`);
    }
    try {
      return await this.planSync.sync(target);
    } catch (err: any) {
      throw new ServiceUnavailableException(`Could not load ${adapter.label} plans: ${err?.message ?? 'unknown error'}`);
    }
  }
}