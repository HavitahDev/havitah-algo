export interface FeedItemDto {
  id: string;
  type: 'post' | 'module' | 'notification';
  score: number;
  source: string;
  metadata?: Record<string, unknown>;
}

export interface FeedResponseDto {
  items: FeedItemDto[];
  cursor?: string;
  debug?: {
    candidateCounts: Record<string, number>;
    dropped: Record<string, number>;
    timingsMs?: Record<string, number>;
  };
}
