import { Injectable, Logger } from '@nestjs/common';
import { FeedSurface } from '../pipeline/types';

export interface CandidateFetchRequest {
  userId: string;
  surface: FeedSurface;
  limit: number;
}

@Injectable()
export class AlgoDataProvider {
  private readonly logger = new Logger(AlgoDataProvider.name);
  private readonly baseUrl = process.env.HAVITAH_CORE_API_URL;
  private readonly token = process.env.HAVITAH_ALGO_BRIDGE_TOKEN;
  private readonly timeoutMs = Number(process.env.HAVITAH_CORE_API_TIMEOUT_MS ?? 400);

  async getCandidates(request: CandidateFetchRequest): Promise<string[]> {
    if (!this.baseUrl || !this.token) {
      this.logger.warn('HAVITAH_CORE_API_URL or HAVITAH_ALGO_BRIDGE_TOKEN missing. Returning empty candidates.');
      return [];
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    const apiBase = this.baseUrl.endsWith('/api')
      ? this.baseUrl
      : `${this.baseUrl}/api`;

    const response = await fetch(`${apiBase}/internal/algo/candidates`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-algo-bridge-token': this.token
      },
      body: JSON.stringify(request),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      this.logger.warn(`Candidate fetch failed with status ${response.status}`);
      return [];
    }

    const payload = (await response.json()) as { ids?: string[] };
    return payload.ids ?? [];
  }
}
