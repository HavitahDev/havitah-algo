import { Inject, Injectable, Optional } from '@nestjs/common';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { RANKERS } from './tokens';

export interface Ranker {
  name: string;
  score(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]>;
}

@Injectable()
export class RankerRegistry {
  private readonly rankers: Ranker[] = [];

  constructor(
    @Optional() @Inject(RANKERS) rankers?: Ranker[]
  ) {
    if (rankers) {
      rankers.forEach((ranker) => this.register(ranker));
    }
  }

  register(ranker: Ranker) {
    this.rankers.push(ranker);
  }

  async score(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]> {
    if (this.rankers.length === 0) {
      return candidates.map((candidate, index) => ({
        ...candidate,
        score: candidate.score ?? 1 - index / Math.max(candidates.length, 1)
      }));
    }

    let scored = candidates;
    for (const ranker of this.rankers) {
      scored = await ranker.score(context, scored);
    }

    return scored;
  }

  list(): string[] {
    return this.rankers.map((ranker) => ranker.name);
  }
}
