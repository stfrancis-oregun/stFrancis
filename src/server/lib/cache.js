const MAX_CACHE_ENTRIES = 100;
const cacheStore = new Map();
const inFlightRequests = new Map();

const setBoundedCache = (key, value) => {
  if (cacheStore.has(key)) {
    cacheStore.delete(key);
  } else if (cacheStore.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cacheStore.keys().next().value;
    if (oldestKey !== undefined) {
      cacheStore.delete(oldestKey);
    }
  }
  cacheStore.set(key, value);
};

export const invalidatePublicCache = () => {
  cacheStore.clear();
};

export const getCacheStats = () => ({
  entries: cacheStore.size,
  inFlight: inFlightRequests.size,
});

/**
 * Caches public GET JSON responses in memory with singleflight stampede protection.
 * Skips authenticated requests and automatically evicts on admin mutations.
 */
export const publicReadCache = (ttlMs = 60_000) => {
  return async (req, res, next) => {
    if (req.method !== 'GET' || req.headers.authorization || req.cookies?.token) {
      return next();
    }

    const cacheKey = req.originalUrl;
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');

    const cached = cacheStore.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cached.payload);
    }

    if (inFlightRequests.has(cacheKey)) {
      try {
        const result = await inFlightRequests.get(cacheKey);
        if (result && result.statusCode === 200) {
          res.set('X-Cache', 'COALESCED');
          return res.status(200).json(result.payload);
        }
      } catch {
        // Fall through to execute request directly if leader failed
      }
    }

    let resolveInFlight;
    const inFlightPromise = new Promise((resolve) => {
      resolveInFlight = resolve;
    });
    inFlightRequests.set(cacheKey, inFlightPromise);

    const originalJson = res.json.bind(res);
    let settled = false;

    const finishInFlight = (result) => {
      if (!settled) {
        settled = true;
        inFlightRequests.delete(cacheKey);
        resolveInFlight(result);
      }
    };

    res.json = (body) => {
      const statusCode = res.statusCode || 200;
      if (statusCode === 200) {
        setBoundedCache(cacheKey, {
          payload: body,
          expiresAt: Date.now() + ttlMs,
        });
        res.set('X-Cache', 'MISS');
        finishInFlight({ statusCode: 200, payload: body });
      } else {
        finishInFlight({ statusCode });
      }
      return originalJson(body);
    };

    res.on('close', () => finishInFlight(null));
    res.on('finish', () => finishInFlight(null));

    next();
  };
};
