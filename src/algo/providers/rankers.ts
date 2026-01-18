import { Inject, Injectable, Logger } from '@nestjs/common';
import { Ranker } from './ranker.registry';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { AlgoConfig } from '../config/algo.config';
import { ALGO_CONFIG } from './tokens';

@Injectable()
export class LightHeuristicRanker implements Ranker {
  name = 'light_heuristic';

  async score(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]> {
    void context;

    return candidates.map((candidate, index) => ({
      ...candidate,
      score: candidate.score ?? 1 - index / Math.max(candidates.length, 1)
    }));
  }
}

@Injectable()
export class MlRestRanker implements Ranker {
  name = 'ml_rest';
  private readonly logger = new Logger(MlRestRanker.name);

  constructor(@Inject(ALGO_CONFIG) private readonly config: AlgoConfig) {}

  async score(context: AlgoRequestContext, candidates: Candidate[]): Promise<Candidate[]> {
    if (!this.config.mlRankerUrl) {
      return candidates;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.config.mlRankerTimeoutMs);

      const response = await fetch(`${this.config.mlRankerUrl}/score`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          userId: context.userId,
          surface: context.surface,
          candidates: candidates.map((candidate) => ({
            id: candidate.id,
            features: candidate.features ?? {}
          }))
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(`ML ranker returned ${response.status}`);
        return candidates;
      }

      const payload = (await response.json()) as { scores?: Array<{ id: string; score: number }> };
      const scores = new Map(payload.scores?.map((entry) => [entry.id, entry.score]));

      return candidates.map((candidate) => ({
        ...candidate,
        score: scores.get(candidate.id) ?? candidate.score ?? 0
      }));
    } catch (error) {
      this.logger.warn(`ML ranker failed: ${(error as Error).message}`);
      return candidates;
    }
  }
}
