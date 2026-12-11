import { BadRequestException, Body, Controller, Get, HttpCode, Patch, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from 'src/auth/jwt.auth.guard';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/profile.dto';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private profileService: ProfileService) {}

  private userId(req: Request): number {
    const id = (req.user as any)?.userId;
    if (!id) throw new BadRequestException('No user found');
    return id;
  }

  @Get()
  get(@Req() req: Request) {
    return this.profileService.get(this.userId(req));
  }

  @Patch()
  @HttpCode(200)
  update(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    return this.profileService.update(this.userId(req), dto);
  }
}