import { Inject, Injectable } from '@nestjs/common';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { AlgoConfig } from '../config/algo.config';
import { ALGO_CONFIG } from './tokens';

@Injectable()
export class FilterEngine {
  constructor(@Inject(ALGO_CONFIG) private readonly config: AlgoConfig) {}

  async filter(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]> {
    const filtered = candidates.filter((candidate) => candidate.id);

    const bySource: Record<string, number> = {};
    const capped: Candidate[] = [];

    for (const candidate of filtered) {
      bySource[candidate.source] = (bySource[candidate.source] ?? 0) + 1;
      if (bySource[candidate.source] <= this.config.maxPerSource) {
        capped.push(candidate);
      }
    }

    if (context.surface !== 'home') {
      return capped;
    }

    const inNetworkLimit = Math.round(context.limit * this.config.inNetworkRatio);
    const inNetwork: Candidate[] = [];
    const outNetwork: Candidate[] = [];

    for (const candidate of capped) {
      if (candidate.source === 'in_network') {
        if (inNetwork.length < inNetworkLimit) {
          inNetwork.push(candidate);
        }
      } else {
        outNetwork.push(candidate);
      }
    }

    return [...inNetwork, ...outNetwork].slice(0, context.limit);
  }
}
