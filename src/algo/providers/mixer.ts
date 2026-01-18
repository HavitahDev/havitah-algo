import { Injectable } from '@nestjs/common';
import { AlgoRequestContext, Candidate, FeedItem } from '../pipeline/types';

@Injectable()
export class Mixer {
  async mix(context: AlgoRequestContext, candidates: Candidate[]): Promise<FeedItem[]> {
    const type = context.surface === 'notifications' ? 'notification' : 'post';

    return candidates.map((candidate) => ({
      id: candidate.id,
      type,
      score: candidate.score ?? 0,
      source: candidate.source,
      metadata: candidate.features
    }));
  }
}
