import { Inject, Injectable, Optional } from '@nestjs/common';
import { AlgoRequestContext, Candidate } from '../pipeline/types';
import { CANDIDATE_SOURCES } from './tokens';

export interface CandidateSource {
  name: string;
  fetch(context: AlgoRequestContext): Promise<Candidate[]>;
}

@Injectable()
export class CandidateSourceRegistry {
  private readonly sources: CandidateSource[] = [];

  constructor(
    @Optional() @Inject(CANDIDATE_SOURCES) sources?: CandidateSource[]
  ) {
    if (sources) {
      sources.forEach((source) => this.register(source));
    }
  }

  register(source: CandidateSource) {
    this.sources.push(source);
  }

  async fetchAll(context: AlgoRequestContext): Promise<Candidate[]> {
    const results = await Promise.all(this.sources.map((source) => source.fetch(context)));
    return results.flat();
  }

  list(): string[] {
    return this.sources.map((source) => source.name);
  }
}
