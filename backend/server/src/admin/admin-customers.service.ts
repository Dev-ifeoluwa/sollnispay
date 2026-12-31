import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma.service';
import { AuditService } from './audit.service';

const monthOf = (d: Date) => new Date(d.getTime() + 3600000).toISOString().slice(0, 7); // Lagos

@Injectable()
export class AdminCustomersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async list() {
    const [users, fundings] = await Promise.all([
      this.prisma.totalUser.findMany({
        orderBy: { createdAt: 'desc' },
        // only these fields: never send password or PIN to the browser
        select: {
          id: true, firstName: true, lastName: true, email: true, phoneNumber: true,
          address: true, city: true, state: true, dateOfBirth: true, balance: true,
          kycLevel: true, createdAt: true, deactivatedAt: true, deletedAt: true,
          paystackAccountNumber: true, paystackBankName: true,
        },
      }),
      this.prisma.transaction.findMany({
        where: { type: 'WALLET_FUNDING', status: 'SUCCESS' },
        select: { userId: true, amount: true, createdAt: true },
      }),
    ]);

    const funded = new Map<number, number>();
    const months = new Map<string, { month: string; registered: number; funding: number }>();
    const month = (d: Date) => {
      const key = monthOf(d);
      if (!months.has(key)) months.set(key, { month: key, registered: 0, funding: 0 });
      return months.get(key)!;
    };
    for (const u of users) month(u.createdAt).registered += 1;
    for (const f of fundings) {
      funded.set(f.userId, (funded.get(f.userId) ?? 0) + f.amount);
      month(f.createdAt).funding += f.amount;
    }

    return {
      totalFunding: fundings.reduce((t, f) => t + f.amount, 0),
      months: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)),
      items: users.filter((u) => !u.deletedAt).map((u) => ({ ...u, totalFunded: funded.get(u.id) ?? 0 })),
    };
  }

  async setActive(adminId: number, ip: string | undefined, id: number, active: boolean) {
    await this.find(id);
    await this.prisma.totalUser.update({ where: { id }, data: { deactivatedAt: active ? null : new Date() } });
    await this.audit.log({ adminId, ip, action: active ? 'CUSTOMER_REACTIVATE' : 'CUSTOMER_DEACTIVATE', targetType: 'TotalUser', targetId: id });
    return { ok: true };
  }

  /** Removes personal details for good. Money records are kept. */
  async remove(adminId: number, ip: string | undefined, id: number) {
    const user = await this.find(id);
    if (user.balance > 0) throw new BadRequestException('This customer still has money in their wallet. Refund it first.');
    const pending = await this.prisma.transaction.count({ where: { userId: id, status: 'PENDING' } });
    if (pending > 0) throw new BadRequestException('This customer has a pending transaction.');

    await this.prisma.$transaction([
      this.prisma.passwordReset.deleteMany({ where: { userId: id } }),
      this.prisma.totalUser.update({
        where: { id },
        data: {
          email: `deleted-${id}@deleted.invalid`,
          password: crypto.randomBytes(32).toString('hex'),
          firstName: 'Deleted', lastName: 'Customer', phoneNumber: '',
          address: null, city: null, state: null, dateOfBirth: null, transactionPin: null,
          paystackAccountNumber: null, paystackAccountName: null, paystackBankName: null,
          deletedAt: new Date(),
        },
      }),
    ]);
    await this.audit.log({ adminId, ip, action: 'CUSTOMER_DELETE', targetType: 'TotalUser', targetId: id });
    return { ok: true };
  }

  private async find(id: number) {
    const user = await this.prisma.totalUser.findFirst({ where: { id, deletedAt: null } });
    if (!user) throw new NotFoundException('Customer not found');
    return user;
  }
}