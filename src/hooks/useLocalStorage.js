import { useState, useEffect, useCallback } from 'react';
import { safeGet, safeSet } from '../utils/storage';

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => safeGet(key, defaultValue));

  useEffect(() => {
    safeSet(key, value);
  }, [key, value]);

  const reset = useCallback(() => {
    setValue(defaultValue);
    safeSet(key, defaultValue);
  }, [key, defaultValue]);

  return [value, setValue, reset];
}
