"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False while rendering on the server and hydrating, then whatever the browser says. */
export function useBrowserValue(read: () => boolean) {
  return useSyncExternalStore(never, read, () => false);
}
