import { Logger, UseGuards } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WsAuthGuard } from 'src/auth/ws-auth.guard';

// cors: '*' ထည့်ပေးမှ Front-end က လှမ်းချိတ်ရင် ပိတ်မချမှာ ဖြစ်ပါတယ်
@WebSocketGateway({ cors: { origin: '*' } })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger('RealtimeGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('send_location')
  @UseGuards(WsAuthGuard)
  handleLocationUpdate(client: Socket, payload: { userId: number; latitude: number; longitude: number }) {
    this.logger.log(`Real-time location received from User ${payload.userId}: [${payload.latitude}, ${payload.longitude}]`);
    
    this.server.emit('location_updated', payload);
    
    return { status: 'broadcasted' };
  }
}