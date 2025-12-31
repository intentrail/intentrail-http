/**
 * HTTP Headers for Intent Manifests
 */

import { INTENT_VERSION } from "@intentrail/core";

/**
 * Standard HTTP headers for serving intent manifests.
 */
export const INTENT_HTTP_HEADERS = {
  "Content-Type": "application/json",
  "X-Intent-Version": INTENT_VERSION,
  "Cache-Control": "no-store, max-age=0",
} as const;

/**
 * Set standard intent headers on a response-like object.
 */
export function setIntentHeaders(res: {
  setHeader?: (name: string, value: string) => void;
  header?: (name: string, value: string) => void;
  set?: (name: string, value: string) => void;
}): void {
  const setHeader = res.setHeader || res.header || res.set;
  if (!setHeader) return;

  for (const [key, value] of Object.entries(INTENT_HTTP_HEADERS)) {
    setHeader.call(res, key, value);
  }
}

