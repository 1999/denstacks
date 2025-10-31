import { type SearchBookEdge } from "../../../src/types/goodreads-schema";
import { CloudflareWorkerError, cloudflareWorkerHandler } from "../shared";

const allowedOrigins = ["http://localhost:8788", "https://denstacks.com"];

const searchHandler: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const origin = request.headers.get("Origin");
  if (!origin || !allowedOrigins.includes(origin)) {
    throw new CloudflareWorkerError({
      message: "Request not allowed",
      statusCode: 400,
      shouldReport: false,
    });
  }

  // Parse JSON body to get the query
  let query: string;
  try {
    const body = (await request.json()) as { query: string };
    query = body.query;
  } catch (err) {
    throw new CloudflareWorkerError({
      message: "Failed to parse request body",
      statusCode: 400,
      cause: err,
      shouldReport: true,
    });
  }

  if (!query) {
    throw new CloudflareWorkerError({
      message: "Query is required",
      statusCode: 400,
      shouldReport: false,
    });
  }

  const normalizedQuery = query.trim().toLowerCase();
  const cacheKey = `search:${normalizedQuery}`;

  // 1. Check KV storage
  const cached = await env.goodreads.get(cacheKey);
  if (cached) {
    console.log("Cache hit: using cached Goodreads search results for query:", normalizedQuery);

    return new Response(cached, {
      headers: { "Content-Type": "application/json" },
    });
  }

  // 2. Query Goodreads GraphQL API
  try {
    let token = await env.goodreads.get("token");
    if (!token && env.GOODREADS_JWT) {
      token = env.GOODREADS_JWT;
    }

    if (!token) {
      throw new CloudflareWorkerError({
        message: "Goodreads JWT token is not available",
        statusCode: 500,
        shouldReport: true,
      });
    }

    console.log("Cache miss: Fetching Goodreads API for query:", normalizedQuery);
    const results = await fetchFromGoodreads(env, normalizedQuery, token);

    // Filter out results without ISBN13
    // "item" and "item.node" are supposed to be required but we see the opposite in Sentry:
    // @see https://denstacks.sentry.io/issues/7251652371/?project=4510490594705408
    const filteredResults = results.filter((item) => item?.node?.details?.isbn13);

    const jsonResponse = JSON.stringify(filteredResults);

    // 3. Save to KV storage (TTL 1 week)
    await env.goodreads.put(cacheKey, jsonResponse, { expirationTtl: 60 * 60 * 24 * 7 });

    return new Response(jsonResponse, {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof CloudflareWorkerError) {
      throw error;
    }

    throw new CloudflareWorkerError({
      message: error instanceof Error ? error.message : "Internal Server Error",
      statusCode: 500,
      cause: error,
      shouldReport: true,
    });
  }
};

async function fetchFromGoodreads(
  env: Env,
  query: string,
  token: string,
  isRetry = false
): Promise<SearchBookEdge[]> {
  console.log("Fetching Goodreads API for query:", query);
  const graphqlQuery = {
    query: `
      query GetSearchSuggestions($query: String!) {
        getSearchSuggestions(query: $query) {
          edges {
            ... on SearchBookEdge {
              node {
                title
                description(stripped: true)
                imageUrl
                details {
                  isbn13
                }
                primaryContributorEdge {
                  node {
                    name
                  }
                }
                secondaryContributorEdges {
                  node {
                    name
                  }
                }
              }
            }
          }
        }
      }
    `,
    variables: { query },
  };

  const response = await fetch(
    "https://kxbwmqov6jgg3daaamb744ycu4.appsync-api.us-east-1.amazonaws.com/graphql",
    {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(graphqlQuery),
    }
  );

  if (response.status === 401) {
    if (isRetry) {
      throw new CloudflareWorkerError({
        message: "Failed to fetch with refreshed Goodreads JWT token",
        statusCode: 500,
        shouldReport: true,
      });
    }

    // Refresh token
    const newToken = await refreshGoodreadsToken(env);
    await env.goodreads.put("token", newToken);

    // Retry recursively
    return fetchFromGoodreads(env, query, newToken, true);
  }

  if (!response.ok) {
    const text = await response.text();
    console.error({ text }, `Goodreads API error: ${text}`);

    throw new CloudflareWorkerError({
      message: `Goodreads API error: ${response.status}`,
      statusCode: 500,
      shouldReport: true,
    });
  }

  const data = (await response.json()) as {
    data: { getSearchSuggestions: { edges: SearchBookEdge[] } };
  };
  const edges = data.data?.getSearchSuggestions?.edges || [];
  return edges;
}

async function refreshGoodreadsToken(env: Env): Promise<string> {
  console.log("Refreshing Goodreads JWT token");
  const cookie = env.GOODREADS_SESSION_COOKIES;
  if (!cookie) {
    throw new CloudflareWorkerError({
      message: "GOODREADS_SESSION_COOKIES is not configured",
      statusCode: 500,
      shouldReport: true,
    });
  }

  const response = await fetch("https://www.goodreads.com/authenticate", {
    headers: {
      accept: "application/json, text/plain, */*",
      "accept-language": "en-GB,en-US;q=0.9,en;q=0.8,ru;q=0.7",
      "if-none-match": 'W/"2f5-wZ966ou3djhrdDKhqpTViD64/tw"',
      priority: "u=1, i",
      "sec-ch-ua": '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"macOS"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      cookie: cookie,
      Referer: "https://www.goodreads.com/",
    },
    body: null,
    method: "GET",
  });

  if (!response.ok) {
    throw new CloudflareWorkerError({
      message: `Failed to refresh Goodreads JWT token: ${response.status}`,
      statusCode: 500,
      shouldReport: true,
    });
  }

  return await response.text();
}

export const onRequestPost = cloudflareWorkerHandler(searchHandler);
