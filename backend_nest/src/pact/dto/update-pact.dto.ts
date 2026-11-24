import { PartialType } from '@nestjs/mapped-types';
import { CreatePactDto } from './create-pact.dto';

export class UpdatePactDto extends PartialType(CreatePactDto) {}
