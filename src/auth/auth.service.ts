import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) {}

    // accept & refresh token
    async generateTokens(userId: number, email: string, role: string) { 
        const payload = { sub: userId, email, role };

        // generate access token (ttl: 15 mins)
        const accessToken = await this.jwtService.signAsync(payload, {
            expiresIn: '15m',
        })

        // generate refresh token (ttl: 7 days)
        const refreshToken = await this.jwtService.signAsync(payload, {
            expiresIn: '7d',
        })

        // refesh token save in database
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 10)

        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: hashedRefreshToken },
        })

        return { accessToken, refreshToken }
    }

    // register
    async register(dto: RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        })

        if(existingUser) {
            throw new ConflictException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10)

        const {confirmPassword, ...restofDto} = dto

        const user = await this.prisma.user.create({
            data: {
                ...restofDto,
                password: hashedPassword,
            }
        })

        const {password, ...userWithoutPassword} = user

        return userWithoutPassword
    }

    // login 
    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        })

        if(!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const tokens = await this.generateTokens(user.id, user.email, user.role)

        return {
            ...tokens
        }
    }

    // refresh token
    async refreshToken(dto: RefreshDto) {
        const { refreshToken } = dto

        try {
            const payload = await this.jwtService.verifyAsync(refreshToken)

            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            })

            if(!user || !user.refreshToken) {
                throw new ForbiddenException('Invalid refresh token');
            }

            const tokenMatch = await bcrypt.compare(refreshToken, user.refreshToken)

            if(!tokenMatch) {
                throw new ForbiddenException('Access denied');
            }

            return this.generateTokens(user.id, user.email, user.role)
        } catch (error) {
            throw new ForbiddenException('Invalid refresh token');
        }
    }

    async logout(userId: number) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null },
        })

        return { message: 'Logged out successfully' }
    }
}
