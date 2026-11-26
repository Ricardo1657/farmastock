import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../services/http/apiClient";

export function useResource<T>(loader: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    window.addEventListener("farmastock:refresh", reload);
    return () => window.removeEventListener("farmastock:refresh", reload);
  }, [reload]);
  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;
    setLoading(true);
    setError("");
    void loader(controller.signal)
      .then((value) => {
        if (!ignore) setData(value);
      })
      .catch((reason) => {
        if (!ignore && !controller.signal.aborted)
          setError(errorMessage(reason));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [loader, revision]);
  return { data, loading, error, reload, setData };
}
