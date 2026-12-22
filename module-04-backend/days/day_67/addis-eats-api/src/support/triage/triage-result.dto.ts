import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
export class TriageResultDto {
  @IsIn(['ORDER_STATUS','PAYMENT','DELIVERY','ACCOUNT','OTHER'])
  category!: 'ORDER_STATUS' | 'PAYMENT' | 'DELIVERY' | 'ACCOUNT' | 'OTHER';
  @IsIn(['LOW','MEDIUM','HIGH'])
  priority!: 'LOW' | 'MEDIUM' | 'HIGH';
  @IsString() @MinLength(1) @MaxLength(180)
  summary!: string;
}
