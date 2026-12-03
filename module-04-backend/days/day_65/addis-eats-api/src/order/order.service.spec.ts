import { Test, TestingModule } from '@nestjs/testing';
import { OrderService } from './order.service';
import { ORDER_REPOSITORY } from './order.repository';
import { RESTAURANT_REPOSITORY } from '../restaurants/restaurants.repository';
import { DISH_REPOSITORY } from '../dishes/dish.repository';
import { NotificationsService } from '../notifications/notifications.service';

describe('OrderService', () => {
  let service: OrderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: ORDER_REPOSITORY, useValue: { all: jest.fn(() => []), byId: jest.fn(), create: jest.fn((value: unknown) => value), updateStatus: jest.fn(), remove: jest.fn() } },
        { provide: RESTAURANT_REPOSITORY, useValue: { byId: jest.fn() } },
        { provide: DISH_REPOSITORY, useValue: { byId: jest.fn() } },
        { provide: NotificationsService, useValue: { orderPlaced: jest.fn().mockResolvedValue(undefined) } },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
