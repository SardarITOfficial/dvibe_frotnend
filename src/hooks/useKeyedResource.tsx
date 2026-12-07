import { useEffect, useRef, useState } from "react";

type ResourceState<T> = {
  key: string | null;
  data: T | null;
  hasError: boolean;
};

export function useKeyedResource<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<ResourceState<T>>({
    key: null,
    data: null,
    hasError: false,
  });
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let isActive = true;

    loadRef
      .current()
      .then((data) => {
        if (isActive) setState({ key, data, hasError: false });
      })
      .catch(() => {
        if (isActive) setState((previous) => ({ ...previous, key, hasError: true }));
      });

    return () => {
      isActive = false;
    };
  }, [key]);

  return {
    data: state.data,
    isLoading: state.key !== key,
    hasError: state.key === key && state.hasError,
  };
}