import { useCallback, useEffect, useState } from "react";

export function useAsyncResource<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setIsLoading(true);
    setVersion((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let isActive = true;

    loader()
      .then((result) => {
        if (!isActive) return;
        setData(result);
        setHasError(false);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isActive) return;
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [loader, version]);

  return { data, setData, isLoading, hasError, reload };
}