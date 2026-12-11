import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { calcCompletion } from './profile-completion';
import { UpdateProfileDto } from './dto/profile.dto';

const MIN_AGE = 18;

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async get(userId: number) {
    const user = await this.prisma.totalUser.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        address: true,
        city: true,
        state: true,
        dateOfBirth: true,
        transactionPin: true, // only used to work out hasPin, never returned
        deletedAt: true,
      },
    });
    if (!user || user.deletedAt) throw new BadRequestException('User not found');

    const { transactionPin, deletedAt, ...rest } = user;
    return {
      ...rest,
      hasPin: !!transactionPin,
      completionPercent: calcCompletion(user),
    };
  }

  async update(userId: number, dto: UpdateProfileDto) {
    // undefined = leave the field alone, null = clear it
    const res = await this.prisma.totalUser.updateMany({
      where: { id: userId, deletedAt: null },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        address: this.blankToNull(dto.address),
        city: this.blankToNull(dto.city),
        state: this.blankToNull(dto.state),
        dateOfBirth:
          dto.dateOfBirth === undefined
            ? undefined
            : dto.dateOfBirth === null || dto.dateOfBirth === ''
              ? null
              : this.parseDob(dto.dateOfBirth),
      },
    });
    if (res.count === 0) throw new BadRequestException('User not found');

    return this.get(userId);
  }

  private blankToNull(value: string | null | undefined): string | null | undefined {
    if (value === undefined) return undefined;
    if (value === null || value.trim() === '') return null;
    return value.trim();
  }

  private parseDob(value: string): Date {
    const d = new Date(value);
    // the round trip catches dates like 2023-02-31 that some engines roll over
    if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
      throw new BadRequestException('Enter a valid date of birth');
    }

    const now = new Date();
    if (d > now) throw new BadRequestException('Date of birth cannot be in the future');
    if (d.getUTCFullYear() < 1900) throw new BadRequestException('Enter a valid date of birth');

    const cutoff = new Date(Date.UTC(now.getUTCFullYear() - MIN_AGE, now.getUTCMonth(), now.getUTCDate()));
    if (d > cutoff) throw new BadRequestException(`You must be at least ${MIN_AGE} years old`);

    return d;
  }
}