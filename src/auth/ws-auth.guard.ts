import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      
      // Handshake auth သို့မဟုတ် Headers ထဲကနေ Token ကို ဆွဲထုတ်ခြင်း
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        throw new WsException('Unauthorized: Token မပါရှိပါ');
      }

      // Token မှန်ကန်မှု ရှိမရှိ စစ်ဆေးခြင်း
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET || "SUPER_SECRET_KEY",
      });

      // Socket Client Context into User Payload 
      (client as any)['user'] = payload;
      
      return true;
    } catch (err) {
      throw new WsException('Unauthorized: Token not correct');
    }
  }
}