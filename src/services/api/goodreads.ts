import { type BookDetailsWithIsbn } from "../../types/book";
import { type SearchBookEdge } from "../../types/goodreads-schema";
import { fetchWithRetry } from "./base";

/**
 * Search Goodreads via Cloudflare Worker
 */
export async function searchGoodreads(query: string): Promise<BookDetailsWithIsbn[]> {
  const response = await fetchWithRetry("/api/goodreads/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });

  const data = (await response.json()) as SearchBookEdge[];

  return data
    .filter((item) => item.node.title && item.node.details?.isbn13)
    .map((item) => {
      const authors = [
        item.node.primaryContributorEdge?.node?.name,
        ...(item.node.secondaryContributorEdges?.map((e) => e?.node?.name) || []),
      ].filter((name): name is string => !!name);

      return {
        title: item.node.title || "Unknown Title",
        description: item.node.description || undefined,
        cover: item.node.imageUrl || undefined,
        authors: authors.length ? authors : ["Unknown Author"],
        isbn13: item.node.details?.isbn13 || "",
      } as BookDetailsWithIsbn;
    });
}
