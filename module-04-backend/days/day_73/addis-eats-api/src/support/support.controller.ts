import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { validateCreateSupportMessageDto } from './triage/create-support-message.dto';
import { TriageService } from './triage/triage.service';
@ApiTags('Support')
@Controller('support-messages')
export class SupportController {
  constructor(private readonly triage: TriageService) {}
  @Post()
  @ApiOperation({summary:'Accept a support message and classify it asynchronously'})
  @ApiCreatedResponse({description:'Message accepted; classification continues in the background.'})
  async create(@Body() body: unknown) {
    const dto = validateCreateSupportMessageDto(body);
    const record=this.triage.accept(dto.message);
    // Persist the work in Redis before returning; the worker classifies it later.
    await this.triage.enqueue(record.id,record.message);
    return { id:record.id, state:record.state, message:'Support message accepted for triage.' };
  }
  @Get(':id')
  @ApiOperation({summary:'Get the current triage state for a support message'})
  find(@Param('id',ParseIntPipe) id:number) {
    const row=this.triage.find(id); if(!row) throw new NotFoundException('Support message not found.');
    return {id:row.id,state:row.state,result:row.result};
  }
}
