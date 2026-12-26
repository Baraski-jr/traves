import { useEffect, useState } from 'react';

// loads data when `deps` change; ignores answers that arrive too late
export function useFetch(load, deps) {
  const [state, setState] = useState({ loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    setState((old) => ({ ...old, loading: true, error: null }));
    load().then(
      (data) => current && setState({ data, loading: false }),
      (error) => current && setState({ error, loading: false }),
    );
    return () => {
      current = false;
    };
  }, [...deps, version]);

  return { ...state, reload: () => setVersion((v) => v + 1) };
}
