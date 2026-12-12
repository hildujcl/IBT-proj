import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { MAILER_SERVICE } from '../src/notifications/interfaces/mailer.interface';
import { BrokenMailerService } from './support/broken-mailer';

describe('POST /api/v1/orders when the mailer is down', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MAILER_SERVICE)
      .useValue(new BrokenMailerService())
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();

    const jwtService = moduleRef.get(JwtService);
    accessToken = await jwtService.signAsync({
      sub: 'outage-test-owner',
      name: 'Outage Test Customer',
      email: 'outage-test@example.com',
      role: 'CUSTOMER',
      tokenType: 'access',
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 201 Created even when sending the confirmation fails', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        restaurantId: 1,
        customer: 'Outage Test Customer',
        area: 'Bole',
        lines: [{ dishId: 1, quantity: 1 }],
      })
      .expect(201);
  });
});
