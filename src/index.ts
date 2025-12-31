/**
 * @intentrail/http
 *
 * HTTP middleware helpers for serving IntentRail manifests.
 */

export { createExpressHandler, type ExpressHandlerOptions } from "./express.js";
export { createFastifyPlugin, type FastifyPluginOptions } from "./fastify.js";
export {
  createStatusHandler,
  type IntentStatusStore,
  type IntentStatusRecord,
} from "./status.js";
export { INTENT_HTTP_HEADERS, setIntentHeaders } from "./headers.js";

