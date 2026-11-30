import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'María Fernanda' })
  @IsString()
  @IsNotEmpty()
  userName: string;

  @ApiProperty({ example: '4421234567' })
  @IsString()
  @IsNotEmpty()
  userPhoneNumber: string;

  @ApiPropertyOptional({ example: 'usuario@correo.com' })
  @IsEmail()
  userEmail?: string;

  @ApiProperty({ minLength: 6 })
  @IsString()
  @MinLength(6)
  userPassword: string;

  @ApiPropertyOptional({ type: [String], default: ['Client'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userRoles?: string[];
}