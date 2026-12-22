import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { OnEvent } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import type { Server, Socket } from 'socket.io';
import type { AuthTokenPayload, AuthUser } from '../auth/auth.types';
import type { Order } from './order.types';
import { OrderService } from './order.service';
import { OrderPolicy } from './order.policy';

const configuredOrigins = (process.env.WS_CORS_ORIGINS ??
  'http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500')
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

type WatchOrderPayload = { orderId: number };

@WebSocketGateway({
  namespace: '/orders',
  cors: {
    origin: configuredOrigins,
    credentials: true,
    methods: ['GET', 'POST'],
  },
})
export class OrdersGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly ordersService: OrderService,
    private readonly orderPolicy: OrderPolicy,
  ) {}

  afterInit(server: Server): void {
    this.logger.log('Orders WebSocket namespace initialized.');
    void server;
  }

  async handleConnection(client: Socket): Promise<void> {
    const authToken = client.handshake.auth?.token;
    const authorization = client.handshake.headers.authorization;
    const headerToken =
      typeof authorization === 'string' && authorization.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length).trim()
        : undefined;
    const token =
      typeof authToken === 'string' && authToken.trim().length > 0
        ? authToken.trim()
        : headerToken;

    if (!token) {
      this.logger.warn(`Rejected unauthenticated socket ${client.id}.`);
      client.disconnect(true);
      return;
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthTokenPayload>(token);
      if (payload.tokenType !== 'access' || !payload.sub || !payload.role) {
        client.disconnect(true);
        return;
      }

      const user: AuthUser = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        ...(payload.restaurantId === undefined
          ? {}
          : { restaurantId: payload.restaurantId }),
      };

      client.data.user = user;
      await client.join(`user:${user.id}`);

      if (user.role === 'RESTAURANT' && user.restaurantId !== undefined) {
        await client.join(`restaurant:${user.restaurantId}`);
      }

      this.logger.log(`Socket ${client.id} authenticated for user ${user.id}.`);
    } catch {
      this.logger.warn(`Rejected socket with invalid token ${client.id}.`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    const user = client.data.user as AuthUser | undefined;
    this.logger.log(
      `Socket ${client.id} disconnected${user ? ` for user ${user.id}` : ''}.`,
    );
  }

  @SubscribeMessage('watchOrder')
  async watchOrder(
    @MessageBody() payload: WatchOrderPayload,
    @ConnectedSocket() client: Socket,
  ): Promise<{ ok: true; orderId: number }> {
    const user = client.data.user as AuthUser | undefined;
    const orderId = Number(payload?.orderId);

    if (!user || !Number.isSafeInteger(orderId) || orderId <= 0) {
      throw new WsException('Order is not available.');
    }

    let order: Order;
    try {
      order = this.ordersService.find(orderId);
    } catch {
      // Deliberately collapse not-found and forbidden into one response.
      throw new WsException('Order is not available.');
    }

    if (!this.orderPolicy.can(user, order)) {
      throw new WsException('Order is not available.');
    }

    await client.join(`order:${orderId}`);
    return { ok: true, orderId };
  }

  @OnEvent('order.status.changed')
  handleOrderStatusChanged(event: {
    orderId: number;
    restaurantId: number;
    ownerId: string;
    status: string;
    order: unknown;
  }): void {
    this.server.to(`order:${event.orderId}`).emit('order.status.changed', {
      orderId: event.orderId,
      status: event.status,
      order: event.order,
    });
  }
}
