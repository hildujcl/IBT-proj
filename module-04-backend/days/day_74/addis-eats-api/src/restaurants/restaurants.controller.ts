import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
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

import { RestaurantsService } from './restaurants.service';
import { validatePaginationQuery } from '../common/pagination/page';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ImageUploadService,
  MAX_IMAGE_SIZE,
} from '../images/image-upload.service';
import type { ImageUploadFile } from '../images/image.types';
import {
  CreateRestaurantDto,
  validateCreateRestaurantDto,
} from './dto/create-restaurant.dto';

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    private readonly imageUploadService: ImageUploadService,
  ) {}

  // GET /api/v1/restaurants/open
  @ApiOperation({ summary: 'Get open restaurants' })
  @ApiQuery({
    name: 'limit',
    required: false,
    example: 20,
    description: 'Page size (1–50).',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    example: 0,
    description: 'Number of records to skip.',
  })
  @ApiResponse({ status: 200, description: 'Open restaurants returned.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get('open')
  findOpen(@Query() query: Record<string, unknown>) {
    return this.restaurantsService.findOpen(validatePaginationQuery(query));
  }

  // GET /api/v1/restaurants
  @ApiOperation({ summary: 'Get all restaurants' })
  @ApiQuery({
    name: 'limit',
    required: false,
    example: 20,
    description: 'Page size (1–50).',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    example: 0,
    description: 'Number of records to skip.',
  })
  @ApiResponse({ status: 200, description: 'Restaurants returned.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.restaurantsService.findAll(validatePaginationQuery(query));
  }

  // GET /api/v1/restaurants/:id
  @ApiOperation({ summary: 'Get a restaurant by ID' })
  @ApiResponse({ status: 200, description: 'Restaurant returned.' })
  @ApiBadRequestResponse({ description: 'Restaurant ID must be an integer.' })
  @ApiNotFoundResponse({ description: 'Restaurant does not exist.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const restaurant = this.restaurantsService.findOne(id);

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} was not found.`);
    }

    return restaurant;
  }

  // POST /api/v1/restaurants
  @ApiOperation({ summary: 'Create a restaurant' })
  @ApiBody({ type: CreateRestaurantDto })
  @ApiCreatedResponse({ description: 'Restaurant created.' })
  @ApiBadRequestResponse({ description: 'Invalid restaurant input.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Post()
  create(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const dto = validateCreateRestaurantDto(body);
    const restaurant = this.restaurantsService.create(dto);

    response.location(`/api/v1/restaurants/${restaurant.id}`);

    return restaurant;
  }

  // POST /api/v1/restaurants/:id/image
  @ApiOperation({ summary: 'Upload or replace a restaurant image' })
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiResponse({ status: 200, description: 'Restaurant image uploaded.' })
  @ApiResponse({
    status: 401,
    description: 'A valid access token is required.',
  })
  @ApiResponse({ status: 404, description: 'Restaurant does not exist.' })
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
    const restaurant = this.restaurantsService.findOne(id);
    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} was not found.`);
    }

    const oldKeys = [restaurant.imageKey, restaurant.thumbnailKey].filter(
      (key): key is string => typeof key === 'string',
    );

    let updatedRestaurant = restaurant;
    await this.imageUploadService.replaceImage(file, oldKeys, (variants) => {
      const updated = this.restaurantsService.updateImages(
        id,
        variants.imageKey,
        variants.thumbnailKey,
      );
      if (!updated) {
        throw new NotFoundException(`Restaurant with ID ${id} was not found.`);
      }
      updatedRestaurant = updated;
    });

    return updatedRestaurant;
  }

  // DELETE /api/v1/restaurants/:id
  @ApiOperation({ summary: 'Delete a restaurant' })
  @ApiNoContentResponse({ description: 'Restaurant deleted.' })
  @ApiBadRequestResponse({ description: 'Restaurant ID must be an integer.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.restaurantsService.remove(id);
  }
}
