export type FeedSurface = 'home' | 'discovery' | 'notifications';

export interface FeedContextDto extends Record<string, unknown> {
  device?: string;
  locale?: string;
  timezone?: string;
  sessionId?: string;
  debug?: boolean;
}

export interface FeedRequestDto {
  userId: string;
  surface: FeedSurface;
  limit?: number;
  cursor?: string;
  context?: FeedContextDto;
}
