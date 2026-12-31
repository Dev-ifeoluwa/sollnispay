import { Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AdminJwtGuard } from './admin-jwt.guard';
import { AdminCustomersService } from './admin-customers.service';

@UseGuards(AdminJwtGuard)
@Controller('admin/customers')
export class AdminCustomersController {
  constructor(private service: AdminCustomersService) {}

  @Get()
  list() {
    return this.service.list();
  }

  @Post(':id/deactivate')
  deactivate(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.service.setActive(req.admin.id, req.ip, id, false);
  }

  @Post(':id/reactivate')
  reactivate(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.service.setActive(req.admin.id, req.ip, id, true);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(req.admin.id, req.ip, id);
  }
}