import { Module } from '@nestjs/common';
import { AlgoModule } from './algo/algo.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [AlgoModule, HealthModule]
})
export class AppModule {}
