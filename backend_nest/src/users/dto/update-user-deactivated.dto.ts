import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateUserDeactivatedDto {
  @IsBoolean()
  @IsNotEmpty()
  deactivated!: boolean;
}