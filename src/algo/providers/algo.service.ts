import { Inject, Injectable, Logger } from '@nestjs/common';
import { FeedRequestDto } from '../dto/feed-request.dto';
import { FeedResponseDto } from '../dto/feed-response.dto';
import { CandidatesRequestDto } from '../dto/candidates-request.dto';
import { CandidatesResponseDto } from '../dto/candidates-response.dto';
import { ScoreRequestDto } from '../dto/score-request.dto';
import { ScoreResponseDto } from '../dto/score-response.dto';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { CandidateSourceRegistry } from './candidate-source.registry';
import { FeatureHydrator } from './feature-hydrator';
import { RankerRegistry } from './ranker.registry';
import { FilterEngine } from './filter-engine';
import { Mixer } from './mixer';
import { AlgoConfig } from '../config/algo.config';
import { ALGO_CONFIG } from './tokens';

@Injectable()
export class AlgoService {
  private readonly logger = new Logger(AlgoService.name);

  constructor(
    private readonly candidateSources: CandidateSourceRegistry,
    private readonly featureHydrator: FeatureHydrator,
    private readonly rankers: RankerRegistry,
    private readonly filterEngine: FilterEngine,
    private readonly mixer: Mixer,
    @Inject(ALGO_CONFIG) private readonly config: AlgoConfig
  ) {}

  async getFeed(request: FeedRequestDto): Promise<FeedResponseDto> {
    const context = this.toContext(
      request.userId,
      request.surface,
      request.limit,
      request.cursor,
      request.context
    );

    const timings: Record<string, number> = {};
    const started = Date.now();

    const candidates = await this.time('candidates', timings, () => this.fetchCandidates(context));
    const hydrated = await this.time('hydrate', timings, () =>
      this.featureHydrator.hydrate(context, candidates)
    );
    const scored = await this.time('rank', timings, () => this.rankers.score(context, hydrated));
    const filtered = await this.time('filter', timings, () => this.filterEngine.filter(context, scored));
    const mixed = await this.time('mix', timings, () => this.mixer.mix(context, filtered));

    return {
      items: mixed,
      cursor: request.cursor,
      debug: request.context?.debug
        ? {
            candidateCounts: this.countBySource(candidates),
            dropped: {
              filtered: Math.max(scored.length - filtered.length, 0)
            },
            timingsMs: { ...timings, total: Date.now() - started }
          }
        : undefined
    };
  }

  async getCandidates(request: CandidatesRequestDto): Promise<CandidatesResponseDto> {
    const context = this.toContext(request.userId, request.surface, request.limit, undefined, request.context);
    const candidates = await this.fetchCandidates(context);

    const bySource: Record<string, string[]> = {};
    for (const candidate of candidates) {
      if (!bySource[candidate.source]) {
        bySource[candidate.source] = [];
      }
      bySource[candidate.source].push(candidate.id);
    }

    return { bySource };
  }

  async scoreCandidates(request: ScoreRequestDto): Promise<ScoreResponseDto> {
    const context: AlgoRequestContext = {
      userId: request.userId,
      surface: request.surface ?? 'home',
      limit: request.candidates.length,
      context: request.context
    };

    const candidates: Candidate[] = request.candidates.map((id) => ({
      id,
      source: 'external'
    }));

    const hydrated = await this.featureHydrator.hydrate(context, candidates);
    const scored = await this.rankers.score(context, hydrated);

    return {
      scores: scored.map((candidate) => ({
        id: candidate.id,
        score: candidate.score ?? 0
      }))
    };
  }

  private async fetchCandidates(context: AlgoRequestContext): Promise<Candidate[]> {
    const candidates = await this.candidateSources.fetchAll(context);
    if (candidates.length > 0) {
      return this.dedupeCandidates(candidates);
    }

    if (this.config.allowFallback) {
      return this.dedupeCandidates(this.fallbackCandidates(context));
    }

    return [];
  }

  private fallbackCandidates(context: AlgoRequestContext): Candidate[] {
    return Array.from({ length: context.limit }, (_, index) => ({
      id: `fallback-${context.surface}-${index + 1}`,
      source: 'fallback'
    }));
  }

  private countBySource(candidates: Candidate[]): Record<string, number> {
    return candidates.reduce<Record<string, number>>((acc, candidate) => {
      acc[candidate.source] = (acc[candidate.source] ?? 0) + 1;
      return acc;
    }, {});
  }

  private dedupeCandidates(candidates: Candidate[]): Candidate[] {
    const seen = new Set<string>();
    const deduped: Candidate[] = [];

    for (const candidate of candidates) {
      if (!candidate.id || seen.has(candidate.id)) {
        continue;
      }
      seen.add(candidate.id);
      deduped.push(candidate);
    }

    return deduped;
  }

  private toContext(
    userId: string,
    surface: 'home' | 'discovery' | 'notifications',
    limit = 30,
    cursor?: string,
    context?: Record<string, unknown>
  ): AlgoRequestContext {
    return {
      userId,
      surface,
      limit: limit ?? this.config.defaultLimit,
      cursor,
      context
    };
  }

  private async time<T>(
    label: string,
    timings: Record<string, number>,
    fn: () => Promise<T>
  ): Promise<T> {
    const started = Date.now();
    try {
      return await fn();
    } finally {
      timings[label] = Date.now() - started;
      this.logger.debug(`${label} took ${timings[label]}ms`);
    }
  }
}
