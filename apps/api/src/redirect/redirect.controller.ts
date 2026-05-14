import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { UrlsService } from '../urls/urls.service';

@Controller()
export class RedirectController {
  constructor(private readonly urlsService: UrlsService) {}

  @Get(':code')
  async redirect(@Param('code') code: string, @Res() res: Response) {
    const url = await this.urlsService.findByCode(code);

    if (!url) {
      throw new NotFoundException('This link does not exist or has expired');
    }

    if (url.expiresAt && url.expiresAt < new Date()) {
      throw new NotFoundException('This link does not exist or has expired');
    }

    await this.urlsService.incrementClickCount(url.id);
    return res.redirect(302, url.destinationUrl);
  }
}
