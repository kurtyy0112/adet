import { Module } from '@nestjs/common';
import { PositionsService } from './position.service';
import { PositionsController } from './positions.controller';
import { DatabaseModule } from '../database/database.module';


@Module({
  imports: [DatabaseModule, PositionsModule],
  controllers: [PositionsController],
  providers: [PositionsService],
  exports: [PositionsService],
})
export class PositionsModule {}