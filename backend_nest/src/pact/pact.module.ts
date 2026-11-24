import { Module } from '@nestjs/common';
import { PactService } from './pact.service';
import { PactController } from './pact.controller';

@Module({
  controllers: [PactController],
  providers: [PactService],
})
export class PactModule {}
