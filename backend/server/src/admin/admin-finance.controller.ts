import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AdminJwtGuard } from './admin-jwt.guard';
import { AdminFinanceService } from './admin-finance.service';

@UseGuards(AdminJwtGuard)
@Controller('admin/finance')
export class AdminFinanceController {
  constructor(private service: AdminFinanceService) {}

  @Get()
  overview() {
    return this.service.overview();
  }

  @Post('fundings')
  add(@Req() req: any, @Body() body: { amountSent?: number; fee?: number; date?: string }) {
    return this.service.addFunding(req.admin.id, req.ip, body);
  }
}