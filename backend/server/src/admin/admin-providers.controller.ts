import { Body, Controller, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AdminJwtGuard } from './admin-jwt.guard';
import { AdminProvidersService } from './admin-providers.service';

@UseGuards(AdminJwtGuard)
@Controller('admin/providers')
export class AdminProvidersController {
  constructor(private service: AdminProvidersService) {}

  // GET /admin/providers/data -> which provider is active, plus status of both
  @Get('data')
  overview() {
    return this.service.overview();
  }

  // PUT /admin/providers/data  { provider: "SABUSS" | "YANGAPLUG", reason?: string }
  @Put('data')
  switch(@Req() req: any, @Body() body: { provider?: string; reason?: string }) {
    return this.service.switchProvider(req.admin, req.ip, body?.provider, body?.reason);
  }

  // POST /admin/providers/data/sync  { provider }
  @Post('data/sync')
  sync(@Body() body: { provider?: string }) {
    return this.service.syncPlans(body?.provider);
  }
}