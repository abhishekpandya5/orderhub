import { useEffect, useReducer } from "react";
import { useDispatch, useSelector } from "react-redux";
import { read } from "../app/store";
export function useRead(name, params = null, enabled = true) {
  const key = JSON.stringify(params);
  const [version, refresh] = useReducer((v) => v + 1, 0);
  const dispatch = useDispatch();
  const entry = useSelector((s) => s.records[name]);
  useEffect(() => {
    if (!enabled) return;
    const task = dispatch(read({ name, key, params: JSON.parse(key) }));
    return () => task.abort();
  }, [dispatch, name, key, version, enabled]);
  const current = enabled && entry?.key === key ? entry : null;
  return {
    refresh,
    loading: enabled && (!current || current.loading),
    error: current?.error,
    ...current?.result,
  };
}
