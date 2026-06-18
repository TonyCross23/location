import { Controller, Get, Logger, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RoleGuard } from 'src/auth/roles.guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  private readonly logger = new Logger('UsersController');
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(AuthGuard, RoleGuard)
  @Roles('ADMIN')
  async findAll() {
    return this.usersService.getAll()
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Req() req: any) {

    if (!req.user) {
      this.logger.error('User payload is missing from request in UsersController');
    }
    const userId = req.user.sub;

    return this.usersService.findOne(userId)
  }
}
