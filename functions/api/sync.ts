import { CloudflareWorkerError, cloudflareWorkerHandler } from "./shared";

const storeSDPDataHandler: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const id = url.searchParams.get("id");
  const type = url.searchParams.get("type");

  if (!id) {
    throw new CloudflareWorkerError({
      message: "Missing 'id' (pairing code)",
      statusCode: 400,
      shouldReport: true,
    });
  }

  if (type !== "offer" && type !== "answer") {
    throw new CloudflareWorkerError({
      message: "Invalid 'type'. Must be 'offer' or 'answer'",
      statusCode: 400,
      shouldReport: true,
    });
  }

  const body = await context.request.json();
  if (!body) {
    throw new CloudflareWorkerError({
      message: "Missing SDP data in request body",
      statusCode: 400,
      shouldReport: true,
    });
  }

  if (!context.env.cross_device_sync) {
    throw new CloudflareWorkerError({
      message: "Sync service (KV) is not configured",
      statusCode: 500,
      shouldReport: true,
    });
  }

  try {
    // KV minimum TTL is 60 seconds. We use 5 minutes to give enough time for humans to scan.
    await context.env.cross_device_sync.put(`sync:${id}:${type}`, JSON.stringify(body), {
      expirationTtl: 300,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    throw new CloudflareWorkerError({
      message: `Failed to store signaling data: ${error instanceof Error ? error.message : String(error)}`,
      statusCode: 500,
      cause: error,
      shouldReport: true,
    });
  }
};

const retrieveSDPDataHandler: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const id = url.searchParams.get("id");
  const type = url.searchParams.get("type");

  if (!id || (type !== "offer" && type !== "answer")) {
    throw new CloudflareWorkerError({
      message: "Invalid parameters",
      statusCode: 400,
      shouldReport: true,
    });
  }

  if (!context.env.cross_device_sync) {
    throw new CloudflareWorkerError({
      message: "Sync service (KV) is not configured",
      statusCode: 500,
      shouldReport: true,
    });
  }

  try {
    const data = await context.env.cross_device_sync.get(`sync:${id}:${type}`);

    if (!data) {
      throw new CloudflareWorkerError({
        message: "Sync code (signalling data) not found or expired",
        statusCode: 404,
        shouldReport: true,
      });
    }

    return new Response(data, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof CloudflareWorkerError) {
      throw error;
    }

    throw new CloudflareWorkerError({
      message: "Failed to retrieve signaling data",
      statusCode: 500,
      cause: error,
      shouldReport: true,
    });
  }
};

/**
 * POST /api/sync?id=<pairing-code>&type=offer|answer
 * Stores the SDP data in KV with a 60-second expiration.
 */
export const onRequestPost = cloudflareWorkerHandler(storeSDPDataHandler);

/**
 * GET /api/sync?id=<pairing-code>&type=offer|answer
 * Retrieves the stored SDP data from KV.
 */
export const onRequestGet = cloudflareWorkerHandler(retrieveSDPDataHandler);
