import { Injectable } from '@nestjs/common';
import { AlgoDataProvider } from './data-provider';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { CandidateSource } from './candidate-source.registry';

@Injectable()
export class InNetworkSource implements CandidateSource {
  name = 'in_network';

  constructor(private readonly dataProvider: AlgoDataProvider) {}

  async fetch(context: AlgoRequestContext): Promise<Candidate[]> {
    if (context.surface === 'notifications') {
      return [];
    }

    const ids = await this.dataProvider.getCandidates({
      userId: context.userId,
      surface: 'home',
      limit: context.limit
    });

    return ids.map((id) => ({ id, source: this.name }));
  }
}

@Injectable()
export class DiscoverySource implements CandidateSource {
  name = 'discovery';

  constructor(private readonly dataProvider: AlgoDataProvider) {}

  async fetch(context: AlgoRequestContext): Promise<Candidate[]> {
    if (context.surface === 'home') {
      return [];
    }

    const ids = await this.dataProvider.getCandidates({
      userId: context.userId,
      surface: context.surface === 'notifications' ? 'notifications' : 'discovery',
      limit: context.limit
    });

    return ids.map((id) => ({ id, source: this.name }));
  }
}

@Injectable()
export class CollaborativeSource implements CandidateSource {
  name = 'collaborative';

  constructor(private readonly dataProvider: AlgoDataProvider) {}

  async fetch(context: AlgoRequestContext): Promise<Candidate[]> {
    if (context.surface !== 'home') {
      return [];
    }

    const ids = await this.dataProvider.getCandidates({
      userId: context.userId,
      surface: 'collaborative',
      limit: context.limit
    });

    return ids.map((id) => ({ id, source: this.name }));
  }
}
