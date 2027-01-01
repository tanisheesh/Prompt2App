'use client';

import { useEffect, useState } from 'react';

export type HealthState = 'checking' | 'ok' | 'degraded';

const HEALTH_TIMEOUT_MS = 5000;

/** Checks the health endpoint once per mount; anything but `ok` is degraded. */
export function useHealthStatus(endpoint: string): HealthState {
  const [health, setHealth] = useState<HealthState>('checking');

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      let next: HealthState = 'degraded';
      try {
        const res = await fetch(endpoint, {
          cache: 'no-store',
          signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
        });
        const body: unknown = res.ok ? await res.json() : null;
        if (
          typeof body === 'object' &&
          body !== null &&
          'status' in body &&
          body.status === 'ok'
        ) {
          next = 'ok';
        }
      } catch {
        next = 'degraded';
      }
      if (active) setHealth(next);
    };

    void checkHealth();
    return () => {
      active = false;
    };
  }, [endpoint]);

  return health;
}
