import {
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShortUrl } from './short-url.entity';
import { CreateUrlDto } from './dto/create-url.dto';
import { RESERVED_CODES } from '../common/constants/reserved-codes.constant';

// Use dynamic import for nanoid (ESM-only in v4+, using v3 CJS)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { nanoid } = require('nanoid');

@Injectable()
export class UrlsService {
  constructor(
    @InjectRepository(ShortUrl)
    private readonly urlsRepository: Repository<ShortUrl>,
  ) {}

  async createUrl(dto: CreateUrlDto, userId: string): Promise<ShortUrl> {
    let shortCode: string;

    if (dto.custom_code) {
      if (RESERVED_CODES.includes(dto.custom_code.toLowerCase())) {
        throw new ConflictException('Short code already taken');
      }
      const existing = await this.urlsRepository.findOne({ where: { shortCode: dto.custom_code } });
      if (existing) {
        throw new ConflictException('Short code already taken');
      }
      shortCode = dto.custom_code;
    } else {
      // Generate unique 8-char nanoid, retry up to 3 times on collision
      let attempts = 0;
      while (attempts < 3) {
        const candidate: string = nanoid(8);
        const existing = await this.urlsRepository.findOne({ where: { shortCode: candidate } });
        if (!existing) {
          shortCode = candidate;
          break;
        }
        attempts++;
      }
      if (!shortCode!) {
        throw new InternalServerErrorException('Failed to generate unique short code');
      }
    }

    const url = this.urlsRepository.create({
      shortCode,
      destinationUrl: dto.destination_url,
      userId,
      expiresAt: dto.expires_at ? new Date(dto.expires_at) : null,
    });

    try {
      return await this.urlsRepository.save(url);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('Short code already taken');
      }
      throw err;
    }
  }

  async findByCode(shortCode: string): Promise<ShortUrl | null> {
    return this.urlsRepository.findOne({ where: { shortCode } });
  }

  async incrementClickCount(id: string): Promise<void> {
    await this.urlsRepository.increment({ id }, 'clickCount', 1);
  }

  async findByUser(
    userId: string,
    page: number,
    limit: number,
  ): Promise<{ data: ShortUrl[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.urlsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async deleteUrl(id: string, userId: string): Promise<void> {
    const url = await this.urlsRepository.findOne({ where: { id } });
    if (!url) {
      throw new NotFoundException('Not found');
    }
    if (url.userId !== userId) {
      throw new ForbiddenException('Forbidden');
    }
    await this.urlsRepository.remove(url);
  }
}
