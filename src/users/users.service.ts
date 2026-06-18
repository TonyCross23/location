import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    // get all users
    async getAll() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                locations: {
                    select: {
                        latitude: true,
                        longitude: true
                    }
                }
            }
        })
    }

    // get one user
    async findOne(id: number) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                role: true,
                locations: {
                    select: {
                        latitude: true,
                        longitude: true
                    }
                }

            }
        })

        if (!user) {
            throw new NotFoundException("User not found")
        }

        return user
    }
}
