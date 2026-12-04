"use client";

import { useEffect, useState } from "react";

/**
 * Atrasa a atualização de um valor até a pessoa parar de digitar.
 * Usado na busca de jogos (300 ms): uma requisição por pausa, não por tecla.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
