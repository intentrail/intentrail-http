/**
 * Express Middleware for IntentRail
 */

import type { Request, Response, NextFunction, RequestHandler } from "express";
import { type IntentManifest, validateManifest, ValidationError } from "@intentrail/core";
import { setIntentHeaders } from "./headers.js";

/**
 * Options for Express handler.
 */
export interface ExpressHandlerOptions {
  /** Function to get intent by ID */
  getIntent: (id: string, req: Request) => Promise<IntentManifest | null>;
  /** Optional error handler */
  onError?: (error: Error, req: Request, res: Response) => void;
  /** Validate manifest before sending (default: true) */
  validate?: boolean;
}

/**
 * Create an Express request handler for serving intents.
 *
 * @example
 * ```typescript
 * import express from "express";
 * import { createExpressHandler } from "@intentrail/http";
 *
 * const app = express();
 *
 * app.get("/intent/:id", createExpressHandler({
 *   getIntent: async (id) => {
 *     return await db.intents.findById(id);
 *   },
 * }));
 * ```
 */
export function createExpressHandler(options: ExpressHandlerOptions): RequestHandler {
  const { getIntent, onError, validate = true } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id;
      if (!id) {
        res.status(400).json({ error: "Missing intent ID" });
        return;
      }

      const intent = await getIntent(id, req);
      if (!intent) {
        res.status(404).json({ error: "Intent not found" });
        return;
      }

      // Validate if requested
      if (validate) {
        try {
          validateManifest(intent);
        } catch (error) {
          if (error instanceof ValidationError) {
            res.status(500).json({ error: "Invalid intent manifest", details: error.issues });
            return;
          }
          throw error;
        }
      }

      // Set headers and send
      setIntentHeaders(res);
      res.json(intent);
    } catch (error) {
      if (onError && error instanceof Error) {
        onError(error, req, res);
        return;
      }
      next(error);
    }
  };
}

/**
 * Express middleware to parse and validate intent from request body.
 */
export function parseIntentBody(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.body) {
        res.status(400).json({ error: "Missing request body" });
        return;
      }

      const intent = validateManifest(req.body);
      (req as Request & { intent: IntentManifest }).intent = intent;
      next();
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({ error: "Invalid intent manifest", details: error.issues });
        return;
      }
      next(error);
    }
  };
}

