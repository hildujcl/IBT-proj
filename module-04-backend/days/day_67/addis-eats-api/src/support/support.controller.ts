import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateSupportMessageDto } from './triage/create-support-message.dto';
import { TriageService } from './triage/triage.service';
@ApiTags('Support')
@Controller('support-messages')
export class SupportController {
  constructor(private readonly triage: TriageService) {}
  @Post()
  @ApiOperation({summary:'Accept a support message and classify it asynchronously'})
  @ApiCreatedResponse({description:'Message accepted; classification continues in the background.'})
  async create(@Body() body: unknown) {
    const dto=plainToInstance(CreateSupportMessageDto,body);
    const errors=await validate(dto,{whitelist:true,forbidNonWhitelisted:true});
    if(errors.length) throw new (await import('@nestjs/common')).BadRequestException('Invalid support message.');
    const record=this.triage.accept(dto.message);
    // Intentionally detached from the HTTP request path. The response is 201 immediately.
    void this.triage.classifyInBackground(record.id,record.message);
    return { id:record.id, state:record.state, message:'Support message accepted for triage.' };
  }
  @Get(':id')
  @ApiOperation({summary:'Get the current triage state for a support message'})
  find(@Param('id',ParseIntPipe) id:number) {
    const row=this.triage.find(id); if(!row) throw new NotFoundException('Support message not found.');
    return {id:row.id,state:row.state,result:row.result};
  }
}
