import { Injectable } from '@nestjs/common';
import { AlgoRequestContext, Candidate } from '../pipeline/types';

@Injectable()
export class FeatureHydrator {
  async hydrate(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]> {
    return candidates.map((candidate) => ({
      ...candidate,
      features: {
        ...candidate.features,
        surface: context.surface,
        userId: context.userId,
        cursor: context.cursor ?? null
      }
    }));
  }
}
