import {
  IsArray,
  IsISO31661Alpha2,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class AddressDto {
  @ApiProperty({ example: '1 Peachtree St' })
  @IsString()
  address1!: string;
  @ApiPropertyOptional({ example: 'Suite 100' })
  @IsOptional()
  @IsString()
  address2?: string;
  @ApiProperty({ example: 'Atlanta' })
  @IsString()
  city!: string;
  @ApiPropertyOptional({ example: 'GA' })
  @IsOptional()
  @IsString()
  stateProvince?: string;
  @ApiProperty({ example: '30301' })
  @IsString()
  postalCode!: string;
  @ApiProperty({ example: 'US' })
  @IsISO31661Alpha2()
  countryCode!: string;
}

class DimensionsDto {
  @ApiProperty({ example: 30 })
  @IsNumber()
  @Min(0.1)
  lengthCm!: number;
  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(0.1)
  widthCm!: number;
  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0.1)
  heightCm!: number;
}

class WeightDto {
  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(0.01)
  weightKg!: number;
}

class ParcelDto {
  @ApiProperty({ type: () => DimensionsDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => DimensionsDto)
  dimensions!: DimensionsDto;

  @ApiProperty({ type: () => WeightDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => WeightDto)
  weight!: WeightDto;
}

export class RateRequestDto {
  @ApiProperty({ type: () => AddressDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => AddressDto)
  origin!: AddressDto;

  // Its own example, so the sample request goes somewhere else.
  @ApiProperty({
    type: () => AddressDto,
    example: {
      address1: '350 5th Ave',
      city: 'New York',
      stateProvince: 'NY',
      postalCode: '10118',
      countryCode: 'US',
    },
  })
  @IsDefined()
  @ValidateNested()
  @Type(() => AddressDto)
  destination!: AddressDto;

  @ApiProperty({ type: () => [ParcelDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ParcelDto)
  parcels!: ParcelDto[];

  @ApiPropertyOptional({
    description: 'Service codes or names to keep. Leave out to get all.',
    example: ['03', '02', '01'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  serviceLevels?: string[];
}
