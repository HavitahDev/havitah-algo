export type FeedSurface = 'home' | 'discovery' | 'notifications' | 'collaborative';

export interface AlgoRequestContext {
  userId: string;
  surface: FeedSurface;
  limit: number;
  cursor?: string;
  context?: Record<string, unknown>;
}

export interface Candidate {
  id: string;
  source: string;
  score?: number;
  features?: Record<string, unknown>;
}

export interface FeedItem {
  id: string;
  type: 'post' | 'module' | 'notification';
  score: number;
  source: string;
  metadata?: Record<string, unknown>;
}

export interface PipelineDebug {
  candidateCounts: Record<string, number>;
  dropped: Record<string, number>;
}
