import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { RoleGuard } from './roles.guard';

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || "SUPER_SECRET_KEY",
      signOptions: { expiresIn: '1h' },
    })
  ],
  providers: [
    AuthService, 
    AuthGuard,
    RoleGuard 
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
