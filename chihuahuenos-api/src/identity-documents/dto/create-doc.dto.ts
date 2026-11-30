import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateIdentityDocumentDto {
  @ApiProperty({ example: '/app/uploads/ine-user-123.jpg' })
  @IsString()
  @IsNotEmpty()
  filePath: string;

  @ApiPropertyOptional({ default: 'PENDING', example: 'PENDING' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId: string;
}