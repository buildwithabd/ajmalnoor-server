import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

// PATCH body: send only the fields you are changing.
export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  returnWindow?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  defaultWarranty?: string;
}
