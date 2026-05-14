import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateUrlDto } from './dto/create-url.dto';
import { UrlsService } from './urls.service';

@Controller('urls')
@UseGuards(JwtAuthGuard)
export class UrlsController {
  constructor(private readonly urlsService: UrlsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  async create(@Body() dto: CreateUrlDto, @Request() req: any) {
    const url = await this.urlsService.createUrl(dto, req.user.id);
    return this.toResponse(url);
  }

  @Get()
  async findAll(
    @Request() req: any,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    const result = await this.urlsService.findByUser(
      req.user.id,
      Math.max(1, parseInt(page, 10) || 1),
      Math.min(100, parseInt(limit, 10) || 20),
    );
    return {
      data: result.data.map(u => this.toResponse(u)),
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Request() req: any) {
    await this.urlsService.deleteUrl(id, req.user.id);
  }

  private toResponse(url: any) {
    const baseUrl = process.env.BASE_SHORT_URL || 'http://localhost:3000';
    return {
      id: url.id,
      short_code: url.shortCode,
      destination_url: url.destinationUrl,
      short_url: `${baseUrl}/${url.shortCode}`,
      expires_at: url.expiresAt,
      click_count: url.clickCount,
      created_at: url.createdAt,
    };
  }
}
