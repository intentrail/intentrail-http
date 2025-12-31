// src/express.ts
import { validateManifest, ValidationError } from "@intentrail/core";

// src/headers.ts
import { INTENT_VERSION } from "@intentrail/core";
var INTENT_HTTP_HEADERS = {
  "Content-Type": "application/json",
  "X-Intent-Version": INTENT_VERSION,
  "Cache-Control": "no-store, max-age=0"
};
function setIntentHeaders(res) {
  const setHeader = res.setHeader || res.header || res.set;
  if (!setHeader) return;
  for (const [key, value] of Object.entries(INTENT_HTTP_HEADERS)) {
    setHeader.call(res, key, value);
  }
}

// src/express.ts
function createExpressHandler(options) {
  const { getIntent, onError, validate = true } = options;
  return async (req, res, next) => {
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

// src/fastify.ts
import { validateManifest as validateManifest2, ValidationError as ValidationError2 } from "@intentrail/core";
function createFastifyPlugin(options) {
  const { prefix = "/intent", getIntent, onSend } = options;
  return async function intentPlugin(fastify) {
    fastify.get(
      `${prefix}/:id`,
      async (request, reply) => {
        const { id } = request.params;
        const intent = await getIntent(id, request);
        if (!intent) {
          reply.code(404);
          throw new Error("Intent not found");
        }
        try {
          validateManifest2(intent);
        } catch (error) {
          if (error instanceof ValidationError2) {
            reply.code(500);
            throw new Error(`Invalid intent manifest: ${error.message}`);
          }
          throw error;
        }
        if (onSend) {
          await onSend(intent, request);
        }
        for (const [key, value] of Object.entries(INTENT_HTTP_HEADERS)) {
          reply.header(key, value);
        }
        return intent;
      }
    );
  };
}

// src/status.ts
import { IntentStatus } from "@intentrail/core";
function createStatusHandler(store) {
  return async (intentId) => {
    return store.get(intentId);
  };
}
export {
  INTENT_HTTP_HEADERS,
  createExpressHandler,
  createFastifyPlugin,
  createStatusHandler,
  setIntentHeaders
};
//# sourceMappingURL=index.js.map