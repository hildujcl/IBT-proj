import { IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
export class CreateSupportMessageDto {
  @IsString() @MinLength(5) @MaxLength(2000) message!: string;
  // Contact details are accepted as metadata but are never passed to AiService or logged.
  @IsOptional() @IsString() @MaxLength(100) customerName?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
}
