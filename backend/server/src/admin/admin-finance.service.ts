import { BadRequestException, Injectable } from '@nestjs/common';
import { Provider } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { DataProviderService } from '../data/data-provider.service';
import { AuditService } from './audit.service';

const PAYSTACK_RATE = 0.01; // what Paystack keeps from each wallet funding
const round = (n: number) => Math.round(n * 100) / 100;

type Row = {
  month: string; revenue: number; cost: number; paystackFunding: number;
  success: number; failed: number; pending: number; reversed: number; missingCost: number;
};

@Injectable()
export class AdminFinanceService {
  constructor(
    private prisma: PrismaService,
    private providers: DataProviderService,
    private audit: AuditService,
  ) {}

  async overview() {
    const [rows, fundings, balances, last] = await Promise.all([
      // Lagos months. Data cost is read from meta. A sale with no saved cost counts as cost = price (zero profit).
      this.prisma.$queryRaw<Row[]>`
        WITH t AS (
          SELECT *, to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Africa/Lagos', 'YYYY-MM') AS month,
                 "status" = 'SUCCESS' AND "type" IN ('AIRTIME','DATA','TV_SUBSCRIPTION','ELECTRICITY','EDUCATION','SPORT') AS sale
          FROM "Transaction"
        )
        SELECT month,
          COALESCE(SUM("amount") FILTER (WHERE sale), 0)::float AS revenue,
          COALESCE(SUM(COALESCE(("meta"->>'costPrice')::float, "amount")) FILTER (WHERE sale), 0)::float AS cost,
          COALESCE(SUM("amount") FILTER (WHERE "status" = 'SUCCESS' AND "type" = 'WALLET_FUNDING' AND "provider" = 'PAYSTACK'), 0)::float AS "paystackFunding",
          COUNT(*) FILTER (WHERE "status" = 'SUCCESS')::int AS success,
          COUNT(*) FILTER (WHERE "status" = 'FAILED')::int AS failed,
          COUNT(*) FILTER (WHERE "status" = 'PENDING')::int AS pending,
          COUNT(*) FILTER (WHERE "status" = 'REVERSED')::int AS reversed,
          COUNT(*) FILTER (WHERE sale AND "meta"->>'costPrice' IS NULL)::int AS "missingCost"
        FROM t GROUP BY month ORDER BY month`,
      this.prisma.apiFunding.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.totalUser.aggregate({ where: { deletedAt: null }, _sum: { balance: true } }),
      this.providers.getYangaplugLastBalance(),
    ]);

    const monthOf = (d: Date) => new Date(d.getTime() + 3600000).toISOString().slice(0, 7);
    const byMonth = new Map(rows.map((r) => [r.month, r]));
    for (const f of fundings) {
      const month = monthOf(f.createdAt);
      if (!byMonth.has(month)) {
        byMonth.set(month, { month, revenue: 0, cost: 0, paystackFunding: 0, success: 0, failed: 0, pending: 0, reversed: 0, missingCost: 0 });
      }
    }

    const months = [...byMonth.values()].map(({ paystackFunding, ...m }) => ({
      ...m,
      paystackFees: round(paystackFunding * PAYSTACK_RATE),
      depositFees: round(fundings.filter((f) => monthOf(f.createdAt) === m.month).reduce((t, f) => t + f.fee, 0)),
    }));

    // Yangaplug only reports its balance after an order, so add deposits recorded since then
    const since = last
      ? fundings
          .filter((f) => f.provider === 'YANGAPLUG' && f.createdAt > new Date(last.at!))
          .reduce((t, f) => t + f.amountSent - f.fee, 0)
      : 0;

    return {
      apiBalance: last ? { value: round(last.value + since), at: last.at } : null,
      customerBalances: balances._sum.balance ?? 0,
      months,
      fundings,
    };
  }

  async addFunding(adminId: number, ip: string | undefined, body: { amountSent?: number; fee?: number; date?: string }) {
    const amountSent = Number(body?.amountSent);
    const fee = Number(body?.fee ?? 0);
    if (!(amountSent > 0) || !(fee >= 0) || fee >= amountSent) throw new BadRequestException('Check the amount and fee');

    // today (Lagos) keeps the current time; an earlier date is saved as that day
    const today = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
    const createdAt = body.date && body.date < today ? new Date(`${body.date}T12:00:00+01:00`) : new Date();
    if (isNaN(createdAt.getTime())) throw new BadRequestException('Invalid date');

    const funding = await this.prisma.apiFunding.create({
      data: { provider: Provider.YANGAPLUG, amountSent, fee, createdAt, adminId },
    });
    await this.audit.log({ adminId, ip, action: 'API_FUNDING_ADD', targetType: 'ApiFunding', targetId: funding.id, after: { amountSent, fee } });
    return funding;
  }
}