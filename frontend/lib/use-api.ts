"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

type State<T> = { path: string; data?: T; error?: string };

export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let outdated = false; // true after the path changed or the page was left: ignore the late answer
    api<T>(path)
      .then((data) => !outdated && setState({ path, data }))
      .catch((error) => !outdated && setState({ path, error: errorMessage(error) }));
    return () => {
      outdated = true;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const setData = useCallback((data: T) => path !== null && setState({ path, data }), [path]);
  // While a new path is loading, do not show the data of the old one
  const current = state?.path === path ? state : null;
  // last: the previous answer. A filter change can keep showing it (dimmed) instead of flashing empty.
  return { data: current?.data, last: state?.data, error: current?.error, reload, setData };
}
