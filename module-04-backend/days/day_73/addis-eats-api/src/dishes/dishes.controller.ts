import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UnprocessableEntityException,
  BadRequestException,
  Delete,
  HttpCode,
  HttpStatus,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';

import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { DishesService } from './dishes.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ImageUploadService,
  MAX_IMAGE_SIZE,
} from '../images/image-upload.service';
import type { ImageUploadFile } from '../images/image.types';
import { CreateDishDto, validateCreateDishDto } from './dto/create-dish.dto';
import { RestaurantReferenceError } from './dish.errors';
import { validatePaginationQuery } from '../common/pagination/page';

@ApiTags('Dishes')
@Controller('dishes')
export class DishesController {
  constructor(
    private readonly dishesService: DishesService,
    private readonly imageUploadService: ImageUploadService,
  ) {}

  // GET /api/v1/dishes
  // GET /api/v1/dishes?restaurantId=1
  @ApiOperation({ summary: 'Get dishes, optionally filtered by restaurant' })
  @ApiQuery({ name: 'restaurantId', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20, description: 'Page size (1–50).' })
  @ApiQuery({ name: 'offset', required: false, example: 0, description: 'Number of records to skip.' })
  @ApiResponse({ status: 200, description: 'Dishes returned.' })
  @ApiBadRequestResponse({
    description: 'Invalid restaurantId query parameter.',
  })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    const pagination = validatePaginationQuery(query);
    const restaurantId = query.restaurantId;
    if (restaurantId === undefined) {
      return this.dishesService.findAll(pagination);
    }

    if (typeof restaurantId !== 'string') {
      throw new BadRequestException('restaurantId must be a positive integer.');
    }
    const parsedId = Number(restaurantId);

    if (!Number.isInteger(parsedId) || parsedId < 1) {
      throw new BadRequestException('restaurantId must be a positive integer.');
    }

    return this.dishesService.findAll(pagination, parsedId);
  }

  // GET /api/v1/dishes/:id
  @ApiOperation({ summary: 'Get a dish by ID' })
  @ApiResponse({ status: 200, description: 'Dish returned.' })
  @ApiBadRequestResponse({ description: 'Dish ID must be an integer.' })
  @ApiNotFoundResponse({ description: 'Dish does not exist.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const dish = this.dishesService.findOne(id);

    if (!dish) {
      throw new NotFoundException(`Dish with ID ${id} was not found.`);
    }

    return dish;
  }

  // POST /api/v1/dishes
  @ApiOperation({ summary: 'Create a dish' })
  @ApiBody({ type: CreateDishDto })
  @ApiCreatedResponse({ description: 'Dish created.' })
  @ApiBadRequestResponse({ description: 'Invalid dish input.' })
  @ApiResponse({ status: 422, description: 'Restaurant reference is invalid.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Post()
  create(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const dto = validateCreateDishDto(body);

    try {
      const dish = this.dishesService.create(dto);

      response.location(`/api/v1/dishes/${dish.id}`);

      return dish;
    } catch (error: unknown) {
      if (error instanceof RestaurantReferenceError) {
        throw new UnprocessableEntityException(error.message);
      }

      throw error;
    }
  }

  // POST /api/v1/dishes/:id/image
  @ApiOperation({ summary: 'Upload or replace a dish image' })
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiResponse({ status: 200, description: 'Dish image uploaded.' })
  @ApiResponse({
    status: 401,
    description: 'A valid access token is required.',
  })
  @ApiResponse({ status: 404, description: 'Dish does not exist.' })
  @ApiResponse({ status: 413, description: 'Image exceeds 2 MB.' })
  @ApiResponse({
    status: 422,
    description: 'Unsupported or invalid image content.',
  })
  @Post(':id/image')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_IMAGE_SIZE },
    }),
  )
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_IMAGE_SIZE }),
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
            skipMagicNumbersValidation: true,
          }),
        ],
      }),
    )
    file: ImageUploadFile,
  ) {
    const dish = this.dishesService.findOne(id);
    if (!dish) {
      throw new NotFoundException(`Dish with ID ${id} was not found.`);
    }

    const oldKeys = [dish.imageKey, dish.thumbnailKey].filter(
      (key): key is string => typeof key === 'string',
    );

    let updatedDish = dish;
    await this.imageUploadService.replaceImage(file, oldKeys, (variants) => {
      const updated = this.dishesService.updateImages(
        id,
        variants.imageKey,
        variants.thumbnailKey,
      );
      if (!updated) {
        throw new NotFoundException(`Dish with ID ${id} was not found.`);
      }
      updatedDish = updated;
    });

    return updatedDish;
  }

  // DELETE /api/v1/dishes/:id
  @ApiOperation({ summary: 'Delete a dish' })
  @ApiNoContentResponse({ description: 'Dish deleted.' })
  @ApiBadRequestResponse({ description: 'Dish ID must be an integer.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.dishesService.remove(id);
  }
}

@ApiTags('Dishes')
@Controller('restaurants')
export class RestaurantDishesController {
  constructor(private readonly dishesService: DishesService) {}

  // GET /api/v1/restaurants/:id/dishes
  @ApiOperation({ summary: 'Get dishes for a restaurant' })
  @ApiQuery({ name: 'limit', required: false, example: 20, description: 'Page size (1–50).' })
  @ApiQuery({ name: 'offset', required: false, example: 0, description: 'Number of records to skip.' })
  @ApiResponse({ status: 200, description: 'Restaurant dishes returned.' })
  @ApiBadRequestResponse({ description: 'Restaurant ID must be an integer.' })
  @ApiNotFoundResponse({ description: 'Restaurant does not exist.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get(':id/dishes')
  findByRestaurant(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Record<string, unknown>,
  ) {
    return this.dishesService.findByRestaurant(id, validatePaginationQuery(query));
  }
}
