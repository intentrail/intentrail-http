/**
 * Fastify Plugin for IntentRail
 */

import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { type IntentManifest, validateManifest, ValidationError } from "@intentrail/core";
import { INTENT_HTTP_HEADERS } from "./headers.js";

/**
 * Options for Fastify plugin.
 */
export interface FastifyPluginOptions {
  /** Route prefix (default: "/intent") */
  prefix?: string;
  /** Function to get intent by ID */
  getIntent: (id: string, request: FastifyRequest) => Promise<IntentManifest | null>;
  /** Optional hook before sending response */
  onSend?: (intent: IntentManifest, request: FastifyRequest) => Promise<void>;
}

/**
 * Create a Fastify plugin for serving intents.
 *
 * @example
 * ```typescript
 * import Fastify from "fastify";
 * import { createFastifyPlugin } from "@intentrail/http";
 *
 * const app = Fastify();
 *
 * app.register(createFastifyPlugin({
 *   getIntent: async (id) => {
 *     return await db.intents.findById(id);
 *   },
 * }));
 * ```
 */
export function createFastifyPlugin(options: FastifyPluginOptions) {
  const { prefix = "/intent", getIntent, onSend } = options;

  return async function intentPlugin(fastify: FastifyInstance): Promise<void> {
    // GET /intent/:id
    fastify.get<{ Params: { id: string } }>(
      `${prefix}/:id`,
      async (request, reply): Promise<IntentManifest> => {
        const { id } = request.params;

        const intent = await getIntent(id, request);
        if (!intent) {
          reply.code(404);
          throw new Error("Intent not found");
        }

        // Validate
        try {
          validateManifest(intent);
        } catch (error) {
          if (error instanceof ValidationError) {
            reply.code(500);
            throw new Error(`Invalid intent manifest: ${error.message}`);
          }
          throw error;
        }

        // Hook
        if (onSend) {
          await onSend(intent, request);
        }

        // Set headers
        for (const [key, value] of Object.entries(INTENT_HTTP_HEADERS)) {
          reply.header(key, value);
        }

        return intent;
      }
    );
  };
}

