import { FeedSurface } from './feed-request.dto';

export interface CandidatesRequestDto {
  userId: string;
  surface: FeedSurface;
  limit?: number;
  context?: Record<string, unknown>;
}
