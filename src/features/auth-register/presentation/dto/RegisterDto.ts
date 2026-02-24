import {
  IsString,
  IsEmail,
  IsOptional,
  IsNumber,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegistrationDto {
  @ApiProperty({
    description: 'Company name',
    example: 'Tech Corp',
  })
  @IsString()
  @IsNotEmpty()
  company_nm: string;

  @ApiProperty({
    description: 'Company email address',
    example: 'company@techcorp.com',
  })
  @IsEmail()
  @IsNotEmpty()
  company_email: string;

  @ApiProperty({
    description: 'Company phone number',
    example: '+1234567890',
  })
  @IsString()
  @IsNotEmpty()
  company_phone: string;

  @ApiProperty({
    description: 'Company domain URL',
    example: 'https://techcorp.com',
  })
  @IsString()
  @IsNotEmpty()
  domain_url: string;

  @ApiProperty({
    description: 'Company logo URL',
    example: 'https://techcorp.com/logo.png',
  })
  @IsString()
  @IsNotEmpty()
  logo_url: string;

  @ApiProperty({
    description: 'Admin full name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  admin_full_nm: string;

  @ApiProperty({
    description: 'Admin email address',
    example: 'admin@techcorp.com',
  })
  @IsEmail()
  @IsNotEmpty()
  admin_email: string;

  @ApiProperty({
    description: 'Admin password hash',
    example: 'hashedpassword123',
  })
  @IsString()
  @IsNotEmpty()
  admin_passwd_hash: string;

  @ApiProperty({
    description: 'Admin phone number (optional)',
    example: '+0987654321',
    required: false,
  })
  @IsString()
  @IsOptional()
  admin_phone?: string;

  @ApiProperty({
    description: 'Trial period in days (optional)',
    example: 30,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  trial_days?: number;
}
