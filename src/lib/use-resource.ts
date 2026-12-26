"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { path: string; data?: T; error?: ApiError };

/**
 * Loads `path` and keeps it fresh. `pollWhile` re-reads while it returns true, slowing from 3 to 15 seconds so a
 * long job does not use up the request limit.
 */
export function useResource<T>(path: string, pollWhile?: (data: T) => boolean) {
  const [state, setState] = useState<State<T>>({ path });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let delay = 3000;
    const load = async () => {
      try {
        const data = await api<T>(path, { signal: controller.signal });
        setState({ path, data });
        if (pollWhile?.(data)) {
          timer = setTimeout(load, delay);
          delay = Math.min(delay * 1.3, 15000);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof ApiError ? err : new ApiError("The server cannot be reached.", 0);
        setState((s) => ({ path, data: s.path === path ? s.data : undefined, error }));
      }
    };
    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [path, pollWhile, version]);

  const current = state.path === path ? state : { path };
  return { data: current.data, error: current.error, loading: !current.data && !current.error, reload };
}
