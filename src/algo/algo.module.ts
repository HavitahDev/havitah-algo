import { Module } from '@nestjs/common';
import { AlgoController } from './controllers/algo.controller';
import { MlController } from './controllers/ml.controller';
import { AlgoService } from './providers/algo.service';
import { CandidateSourceRegistry } from './providers/candidate-source.registry';
import { FeatureHydrator } from './providers/feature-hydrator';
import { RankerRegistry } from './providers/ranker.registry';
import { FilterEngine } from './providers/filter-engine';
import { Mixer } from './providers/mixer';
import { loadAlgoConfig } from './config/algo.config';
import { AlgoDataProvider } from './providers/data-provider';
import { CollaborativeSource, DiscoverySource, InNetworkSource } from './providers/candidate-sources';
import { LightHeuristicRanker, MlRestRanker } from './providers/rankers';
import { ALGO_CONFIG, CANDIDATE_SOURCES, RANKERS } from './providers/tokens';

@Module({
  controllers: [AlgoController, MlController],
  providers: [
    {
      provide: ALGO_CONFIG,
      useFactory: loadAlgoConfig
    },
    {
      provide: CANDIDATE_SOURCES,
      useFactory: (
        inNetwork: InNetworkSource,
        collaborative: CollaborativeSource,
        discovery: DiscoverySource
      ) => [inNetwork, collaborative, discovery],
      inject: [InNetworkSource, CollaborativeSource, DiscoverySource]
    },
    {
      provide: RANKERS,
      useFactory: (light: LightHeuristicRanker, ml: MlRestRanker) => [light, ml],
      inject: [LightHeuristicRanker, MlRestRanker]
    },
    AlgoService,
    CandidateSourceRegistry,
    FeatureHydrator,
    RankerRegistry,
    FilterEngine,
    Mixer,
    AlgoDataProvider,
    InNetworkSource,
    DiscoverySource,
    CollaborativeSource,
    LightHeuristicRanker,
    MlRestRanker
  ]
})
export class AlgoModule {}
