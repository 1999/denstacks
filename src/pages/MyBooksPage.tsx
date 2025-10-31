import React, { useState, useEffect, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { type BookRecord, type ListRecord } from "../services/database";
import { formatAuthors, generateBookUrl, formatDate } from "../utils/format";
import { BookSpine } from "../components/BookSpine";
import { captureException } from "../utils/sentry";
import { SEO } from "../components/SEO";
import { useStorage } from "../contexts/StorageContext";
import { PageLayout } from "../components/PageLayout";
import { ViewToggle, type ViewMode } from "../components/ViewToggle";
import { BookGridItem } from "../components/BookGridItem";
import { ListHeading } from "../components/ListHeading";

const BOOKS_PER_PAGE = 20;

export const MyBooksPage: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  if (!listId) throw new Error("listId is required");

  const navigate = useNavigate();
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [totalBooks, setTotalBooks] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [lists, setLists] = useState<ListRecord[]>([]);
  const { storage } = useStorage();

  const loadInitialBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [booksResult, preferredUI] = await Promise.all([
        storage.getBooksByList(listId, BOOKS_PER_PAGE, 0),
        storage.getMetadataRecord("preferredListUI"),
      ]);

      setBooks(booksResult.records);
      setTotalBooks(booksResult.total);
      if (preferredUI === "grid" || preferredUI === "list") {
        setViewMode(preferredUI);
      }
    } catch (err) {
      captureException(err);
      setError("Failed to load books. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [storage, listId]);

  useEffect(() => {
    loadInitialBooks();
  }, [loadInitialBooks]);

  useEffect(() => {
    storage.getLists().then(setLists).catch(captureException);
  }, [storage]);

  const handleViewModeChange = async (mode: ViewMode) => {
    setViewMode(mode);
    try {
      await storage.updateMetadataRecord("preferredListUI", mode);
    } catch (err) {
      captureException(err);
    }
  };

  const loadMoreBooks = async () => {
    if (loadingMore || !totalBooks || books.length >= totalBooks) return;

    try {
      setLoadingMore(true);

      const { records: moreBooks } = await storage.getBooksByList(
        listId,
        BOOKS_PER_PAGE,
        books.length
      );

      if (moreBooks.length) {
        setBooks((prev) => [...prev, ...moreBooks]);
      }
    } catch (err) {
      captureException(err);
      setError("Failed to load more books. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <PageLayout className="px-4">
      <SEO
        title="My Personal Library on Den Stacks"
        description="View and manage your personal book collection. Organize your library and rediscover your favorite books."
      />
      {error && (
        <div className="bg-library-burgundy-50 border-library-burgundy-500 mb-6 rounded-lg border-l-4 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-library-burgundy-900 text-sm font-semibold">Error</h3>
              <div className="text-library-burgundy-800 mt-2 text-sm">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={loadInitialBooks}
                  className="bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 rounded-md px-3 py-2 text-sm font-medium text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="border-library-burgundy-600 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <span className="text-library-brown-700 ml-2 font-medium">Loading library...</span>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="border-library-brown-300 flex items-center justify-between border-b-2 pb-3">
            <ListHeading
              lists={lists}
              currentListId={listId}
              totalBooks={totalBooks}
              onCreateList={async (name) => {
                const newList = await storage.createList(name);
                setLists((prev) => [...prev, newList]);
                navigate(`/mybooks/${newList.id}`);
              }}
            />
            {books.length > 0 && <ViewToggle mode={viewMode} onModeChange={handleViewModeChange} />}
          </div>

          {books.length > 0 ? (
            <>
              {viewMode === "list" ? (
                <div className="flex flex-col space-y-4">
                  {books.map((book) => (
                    <Link
                      key={book.id}
                      to={generateBookUrl(book)}
                      className="group relative block overflow-hidden rounded-lg border border-gray-100 bg-white p-6 pl-8 shadow-sm transition-all duration-300 hover:shadow-md"
                    >
                      <BookSpine coverUrl={book.cover} fallbackColor="brown" />

                      <div className="flex items-start justify-between transition-transform duration-300 ease-out group-hover:translate-x-3">
                        <div>
                          <h3 className="text-library-brown-900 group-hover:text-library-burgundy-700 font-serif text-lg font-bold transition-colors">
                            {book.title}
                          </h3>
                          <p className="text-library-brown-600 mt-1 text-sm italic">
                            by {formatAuthors(book.authors)}
                          </p>
                        </div>
                        <div className="ml-4 flex-shrink-0">
                          <p className="text-library-brown-400 text-right text-xs whitespace-nowrap">
                            Added on {formatDate(book.createdAt)}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {books.map((book) => (
                    <BookGridItem key={book.id} book={book} fallbackColor="brown" />
                  ))}
                </div>
              )}

              {totalBooks && books.length < totalBooks && (
                <div className="flex justify-center pt-6">
                  <button
                    onClick={loadMoreBooks}
                    disabled={loadingMore}
                    className="border-library-burgundy-600 text-library-burgundy-700 hover:bg-library-burgundy-600 focus:ring-library-burgundy-500 inline-flex items-center rounded-lg border-2 bg-white px-6 py-3 text-base font-semibold shadow-sm transition-all duration-200 hover:text-white focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loadingMore ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-current"></div>
                        Loading...
                      </>
                    ) : (
                      "Load more books"
                    )}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center">
              {lists.length <= 1 ? (
                <>
                  <h2 className="text-library-brown-900 mb-2 font-serif text-2xl font-bold">
                    You haven't added any books to your library yet.
                  </h2>
                  <p className="text-library-brown-600">
                    When you find a book you've read, click "Mark as read" or add a review and it
                    will automatically appear here.
                  </p>
                </>
              ) : (
                <h2 className="text-library-brown-900 mb-2 font-serif text-2xl font-bold">
                  No books in this list yet.
                </h2>
              )}
            </div>
          )}
        </div>
      )}
    </PageLayout>
  );
};
