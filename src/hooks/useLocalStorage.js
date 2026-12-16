import { useState } from 'react';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch (error) {
      console.error(`Unable to read ${key} from localStorage`, error);
      return initialValue;
    }
  });

  const updateValue = (nextValue) => {
    setValue((previous) => {
      const resolved = typeof nextValue === 'function' ? nextValue(previous) : nextValue;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch (error) {
        console.error(`Unable to save ${key} to localStorage`, error);
      }
      return resolved;
    });
  };

  return [value, updateValue];
}
