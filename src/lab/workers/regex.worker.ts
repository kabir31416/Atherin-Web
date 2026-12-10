/// <reference lib="webworker" />
import { runRegex } from "../lib/regex";

/* Evaluates user regexes off the main thread so catastrophic backtracking
 * can be stopped by terminating the worker. */
self.onmessage = (e: MessageEvent<{ id: number; pattern: string; flags: string; text: string; replacement?: string }>) => {
  const { id, pattern, flags, text, replacement } = e.data;
  const result = runRegex(pattern, flags, text, replacement);
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, result });
};
