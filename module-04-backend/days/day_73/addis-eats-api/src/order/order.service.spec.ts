import { Test, TestingModule } from '@nestjs/testing';
import { OrderService } from './order.service';
import { ORDER_REPOSITORY } from './order.repository';
import { RESTAURANT_REPOSITORY } from '../restaurants/restaurants.repository';
import { DISH_REPOSITORY } from '../dishes/dish.repository';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { getQueueToken } from '@nestjs/bullmq';

describe('OrderService', () => {
  let service: OrderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: ORDER_REPOSITORY, useValue: { all: jest.fn(() => []), byId: jest.fn(), create: jest.fn((value: unknown) => value), updateStatus: jest.fn(), remove: jest.fn() } },
        { provide: RESTAURANT_REPOSITORY, useValue: { byId: jest.fn() } },
        { provide: DISH_REPOSITORY, useValue: { byId: jest.fn() } },
        { provide: getQueueToken('notifications'), useValue: { add: jest.fn().mockResolvedValue(undefined) } },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
