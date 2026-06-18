import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RealtimeGateway } from 'src/realtime/realtime/realtime.gateway';
import { CreateTrackingDto } from './dto/create-tracking.dto';

@Injectable()
export class TrackingService {
    private readonly logger = new Logger('TrackingService');
    constructor(
        private prisma: PrismaService,
        private realtimeGateWay: RealtimeGateway
    ) { }

    // save location into db
    async saveLocation(userId: number, dto: CreateTrackingDto) {
        try {
            const location = await this.prisma.location.upsert({
                where: { userId: userId },
                update: {
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    createdAt: new Date()
                },
                create: {
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    userId: userId
                }
            })

            this.realtimeGateWay.server.emit('loction_update', {
                userId,
                latitude: location.latitude,
                longitude: location.longitude,
                createdAt: location.createdAt
            })

            this.logger.log(`Location saved and broadcasted for User ID: ${userId}`);

            return {
                message: "Location save succefully",
                data: location
            }
        } catch (error) {
            throw new InternalServerErrorException("something wrong")
        }
    }

    async getHistory(userId: number) {
        try {
            const history = await this.prisma.location.findMany({
                where: { userId },
                orderBy: { createdAt: "desc" }
            })

            return {
                count: history.length,
                history: history
            }
        } catch (error) {
            throw new InternalServerErrorException("Something wrong")
        }
    }
}
