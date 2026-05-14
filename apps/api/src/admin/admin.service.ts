import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShortUrl } from '../urls/short-url.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(ShortUrl)
    private readonly urlsRepository: Repository<ShortUrl>,
  ) {}

  async findAll(
    page: number,
    limit: number,
    userId?: string,
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    const query = this.urlsRepository
      .createQueryBuilder('url')
      .leftJoinAndSelect('url.user', 'user')
      .orderBy('url.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (userId) {
      query.where('url.userId = :userId', { userId });
    }

    const [urls, total] = await query.getManyAndCount();

    const data = urls.map(url => ({
      id: url.id,
      short_code: url.shortCode,
      destination_url: url.destinationUrl,
      short_url: `${process.env.BASE_SHORT_URL || 'http://localhost:3000'}/${url.shortCode}`,
      expires_at: url.expiresAt,
      click_count: url.clickCount,
      created_at: url.createdAt,
      owner_email: url.user?.email,
    }));

    return { data, total, page, limit };
  }

  async deleteAny(id: string): Promise<void> {
    const url = await this.urlsRepository.findOne({ where: { id } });
    if (!url) {
      throw new NotFoundException('Not found');
    }
    await this.urlsRepository.remove(url);
  }
}
