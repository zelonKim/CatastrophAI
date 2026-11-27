import { Module } from '@nestjs/common';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { R2Provider } from 'utils/r2.provider';

@Module({
  controllers: [UsersController],
  providers: [UsersService, R2Provider],
})
export class UsersModule {}
