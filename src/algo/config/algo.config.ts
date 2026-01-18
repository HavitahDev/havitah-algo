export interface AlgoConfig {
  defaultLimit: number;
  inNetworkRatio: number;
  maxPerSource: number;
  allowFallback: boolean;
  mlRankerUrl?: string;
  mlRankerTimeoutMs: number;
}

export function loadAlgoConfig(): AlgoConfig {
  const defaultLimit = Number(process.env.ALGO_DEFAULT_LIMIT ?? 30);
  const inNetworkRatio = Number(process.env.ALGO_IN_NETWORK_RATIO ?? 0.6);
  const maxPerSource = Number(process.env.ALGO_MAX_PER_SOURCE ?? 50);
  const allowFallback = (process.env.ALGO_ALLOW_FALLBACK ?? 'true') === 'true';
  const mlRankerUrl = process.env.ML_RANKER_URL;
  const mlRankerTimeoutMs = Number(process.env.ML_RANKER_TIMEOUT_MS ?? 400);

  return {
    defaultLimit: Number.isFinite(defaultLimit) ? defaultLimit : 30,
    inNetworkRatio: Number.isFinite(inNetworkRatio) ? inNetworkRatio : 0.6,
    maxPerSource: Number.isFinite(maxPerSource) ? maxPerSource : 50,
    allowFallback,
    mlRankerUrl,
    mlRankerTimeoutMs
  };
}
