import { Body, Controller, Post } from '@nestjs/common';
import { AlgoService } from '../providers/algo.service';
import { FeedRequestDto } from '../dto/feed-request.dto';
import { FeedResponseDto } from '../dto/feed-response.dto';
import { CandidatesRequestDto } from '../dto/candidates-request.dto';
import { CandidatesResponseDto } from '../dto/candidates-response.dto';
import { ScoreRequestDto } from '../dto/score-request.dto';
import { ScoreResponseDto } from '../dto/score-response.dto';

@Controller('havitah-algo')
export class AlgoController {
  constructor(private readonly algoService: AlgoService) {}

  @Post('feed')
  async feed(@Body() request: FeedRequestDto): Promise<FeedResponseDto> {
    return this.algoService.getFeed(request);
  }

  @Post('candidates')
  async candidates(
    @Body() request: CandidatesRequestDto
  ): Promise<CandidatesResponseDto> {
    return this.algoService.getCandidates(request);
  }

  @Post('score')
  async score(@Body() request: ScoreRequestDto): Promise<ScoreResponseDto> {
    return this.algoService.scoreCandidates(request);
  }
}
