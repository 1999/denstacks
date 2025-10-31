export const onRequest: PagesFunction<Env> = async (context) => {
  try {
    const envelope = await context.request.arrayBuffer();
    const pieces = new TextDecoder().decode(envelope).split("\n");

    // The first line of the envelope is the header JSON
    const header = JSON.parse(pieces[0]);
    if (!header.dsn) {
      throw new Error("No DSN in envelope header");
    }

    const dsn = new URL(header.dsn);
    const projectId = dsn.pathname?.replace("/", "");

    // Validate against the configured DSN
    // We assume VITE_SENTRY_DSN is available in the environment bindings
    if (!context.env.VITE_SENTRY_DSN) {
      throw new Error("VITE_SENTRY_DSN is not configured");
    }

    const configuredDsn = new URL(context.env.VITE_SENTRY_DSN);
    const configuredProjectId = configuredDsn.pathname?.replace("/", "");

    if (dsn.hostname !== configuredDsn.hostname) {
      throw new Error(`Invalid sentry hostname: ${dsn.hostname}`);
    }

    if (projectId !== configuredProjectId) {
      throw new Error(`Invalid sentry project id: ${projectId}`);
    }

    const sentryUrl = `https://${configuredDsn.hostname}/api/${projectId}/envelope/`;

    return fetch(sentryUrl, {
      method: "POST",
      body: envelope,
    });
  } catch (e) {
    console.error("Error tunneling to Sentry:", e);
    return new Response(JSON.stringify({ error: "Error tunneling to Sentry" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
