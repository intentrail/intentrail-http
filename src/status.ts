/**
 * Intent Status Endpoint
 *
 * Standard format for polling intent execution status.
 */

import { IntentStatus, type IntentStatusType } from "@intentrail/core";

/**
 * Intent status record.
 */
export interface IntentStatusRecord {
  /** Intent ID */
  intentId: string;
  /** Current status */
  status: IntentStatusType;
  /** Transaction signature (if executed) */
  txSignature?: string;
  /** Error message (if failed) */
  error?: string;
  /** Last updated timestamp */
  updatedAt: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Status store interface.
 */
export interface IntentStatusStore {
  /** Get status by intent ID */
  get(intentId: string): Promise<IntentStatusRecord | null>;
  /** Set status */
  set(record: IntentStatusRecord): Promise<void>;
}

/**
 * In-memory status store for development.
 */
export class InMemoryStatusStore implements IntentStatusStore {
  private store = new Map<string, IntentStatusRecord>();

  async get(intentId: string): Promise<IntentStatusRecord | null> {
    return this.store.get(intentId) ?? null;
  }

  async set(record: IntentStatusRecord): Promise<void> {
    this.store.set(record.intentId, record);
  }
}

/**
 * Create a status handler function.
 *
 * @example
 * ```typescript
 * const store = new InMemoryStatusStore();
 * const handler = createStatusHandler(store);
 *
 * // Express
 * app.get("/status/:intentId", async (req, res) => {
 *   const status = await handler(req.params.intentId);
 *   if (!status) {
 *     res.status(404).json({ error: "Not found" });
 *   } else {
 *     res.json(status);
 *   }
 * });
 * ```
 */
export function createStatusHandler(store: IntentStatusStore) {
  return async (intentId: string): Promise<IntentStatusRecord | null> => {
    return store.get(intentId);
  };
}

/**
 * Create a new pending status record.
 */
export function createPendingStatus(intentId: string): IntentStatusRecord {
  return {
    intentId,
    status: IntentStatus.PENDING,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Create an executed status record.
 */
export function createExecutedStatus(
  intentId: string,
  txSignature: string
): IntentStatusRecord {
  return {
    intentId,
    status: IntentStatus.EXECUTED,
    txSignature,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Create a failed status record.
 */
export function createFailedStatus(
  intentId: string,
  error: string
): IntentStatusRecord {
  return {
    intentId,
    status: IntentStatus.FAILED,
    error,
    updatedAt: new Date().toISOString(),
  };
}

export { IntentStatus };

