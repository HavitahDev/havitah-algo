export interface ScoreRequestDto {
  userId: string;
  surface?: 'home' | 'discovery' | 'notifications';
  candidates: string[];
  context?: Record<string, unknown>;
}
