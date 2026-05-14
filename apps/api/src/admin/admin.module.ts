import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShortUrl } from '../urls/short-url.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([ShortUrl])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
