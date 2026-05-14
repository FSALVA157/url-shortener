import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('urls')
  async findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '50',
    @Query('user_id') userId?: string,
  ) {
    return this.adminService.findAll(
      Math.max(1, parseInt(page, 10) || 1),
      Math.min(200, parseInt(limit, 10) || 50),
      userId,
    );
  }

  @Delete('urls/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.adminService.deleteAny(id);
  }
}
