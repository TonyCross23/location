import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { CreateTrackingDto } from './dto/create-tracking.dto';
import { TrackingService } from './tracking.service';

@Controller('tracking')
@UseGuards(AuthGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async saveLocation(@Req() req: any, @Body() dto: CreateTrackingDto) {
    const userId = req.user.sub;

    return this.trackingService.saveLocation(userId, dto)
  }

  @Get('history')
  @HttpCode(HttpStatus.OK)
  async getHistory(@Req() req: any) {
     const userId = req.user.sub

     const result = await this.trackingService.getHistory(userId)

    return result.history
  }
}
