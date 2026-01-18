# Havitah Algo Service

Standalone recommendation service for Havitah. This repo provides a pipeline-based algorithm service with REST endpoints for home feed, discovery feed, and notifications.

## Endpoints

- `POST /havitah-algo/feed`
- `POST /havitah-algo/candidates`
- `POST /havitah-algo/score`
- `POST /ml/score`
- `GET /health`

## Request examples

Feed request:

```
{
  "userId": "uuid",
  "surface": "home",
  "limit": 30,
  "cursor": "opaque",
  "context": {
    "device": "ios",
    "locale": "en-US"
  }
}
```

Candidates request:

```
{
  "userId": "uuid",
  "surface": "discovery",
  "limit": 50
}
```

Score request:

```
{
  "userId": "uuid",
  "candidates": ["post-1", "post-2"]
}
```

## Pipeline stages

1. Candidate sources (register via `CandidateSourceRegistry`)
2. Feature hydration (`FeatureHydrator`)
3. Ranking hooks (`RankerRegistry`)
4. Filtering (`FilterEngine`)
5. Mixing (`Mixer`)

## ML hooks

Implement and register `Ranker` providers to call external models or internal ML services. This allows an early light-ranker and a heavier scorer later in the pipeline. A stub ML ranker is exposed at `POST /ml/score` for local testing.

## Environment variables

- `HAVITAH_CORE_API_URL`: Base URL for the Havitah core API (used to fetch candidate IDs).
- `HAVITAH_ALGO_BRIDGE_TOKEN`: Shared token for `/internal/algo/candidates` on the core API.
- `HAVITAH_CORE_API_TIMEOUT_MS`: Timeout for core API candidate requests.
- `ALGO_DEFAULT_LIMIT`: Default feed limit if none provided.
- `ALGO_IN_NETWORK_RATIO`: Ratio of in-network items in home feed (0-1).
- `ALGO_MAX_PER_SOURCE`: Max items allowed per candidate source.
- `ALGO_ALLOW_FALLBACK`: Return fallback candidates when sources are empty (`true`/`false`).
- `ML_RANKER_URL`: Base URL for external ML ranker service.
- `ML_RANKER_TIMEOUT_MS`: ML ranker timeout.

## Integration with `nestjs-server`

Call `POST /havitah-algo/feed` for home/discovery/notifications. The `surface` parameter controls which pipeline configuration is used.

## Local quickstart

```
npm install
cp .env.sample .env
npm run start:dev
```
