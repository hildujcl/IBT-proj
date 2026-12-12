import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { ConfigModule } from './config/config.module';
import { LoggingModule } from './common/logging/logging.module';
import { AuthModule } from './auth/auth.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { DishesModule } from './dishes/dishes.module';
import { OrderModule } from './order/order.module';
import { SupportModule } from './support/support.module';
import { NotificationsQueueModule } from './notifications-queue/notifications-queue.module';
import { NotificationsWorkerModule } from './notifications-queue/notifications-worker.module';
import { DiagnosticsModule } from './diagnostics/diagnostics.module';
import { SecurityProbeModule } from './security-probe/security-probe.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DemoSeedService } from './seed/demo-seed.service';

@Module({
  imports: [
    // 1. Configuration and application-wide event/scheduling infrastructure.
    ConfigModule,
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),

    // 2. Cross-cutting infrastructure.
    LoggingModule,
    NotificationsQueueModule,

    // 3. Identity and core business domains.
    AuthModule,
    RestaurantsModule,
    DishesModule,
    OrderModule,
    SupportModule,

    // 4. Background workers and operational endpoints.
    NotificationsWorkerModule,
    DiagnosticsModule,
    SecurityProbeModule,
  ],
  controllers: [AppController],
  providers: [
    // Application entry point and deterministic local data.
    AppService,
    DemoSeedService,

    // Global HTTP policy is registered last so it wraps application routes.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
