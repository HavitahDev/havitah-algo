import { Body, Controller, Post } from '@nestjs/common';

interface MlScoreRequest {
  userId: string;
  surface: 'home' | 'discovery' | 'notifications';
  candidates: Array<{ id: string; features?: Record<string, unknown> }>;
}

@Controller('ml')
export class MlController {
  @Post('score')
  score(@Body() body: MlScoreRequest) {
    const scores = body.candidates.map((candidate) => ({
      id: candidate.id,
      score: this.hashScore(`${body.userId}:${body.surface}:${candidate.id}`)
    }));

    return { scores };
  }

  private hashScore(value: string): number {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }
    return (hash % 1000) / 1000;
  }
}
