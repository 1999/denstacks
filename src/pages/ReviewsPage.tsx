import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import type { ReviewRecord } from "../services/database";
import { formatAuthors, generateBookUrl, formatDate } from "../utils/format";
import { BookSpine } from "../components/BookSpine";
import { SEO } from "../components/SEO";

import { captureException } from "../utils/sentry";
import { useStorage } from "../contexts/StorageContext";
import { PageLayout } from "../components/PageLayout";

const REVIEWS_PER_PAGE = 20;

export const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [totalReviews, setTotalReviews] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { storage } = useStorage();

  const loadInitialReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { records: initialReviews, total } = await storage.getAllReviews(REVIEWS_PER_PAGE, 0);

      setReviews(initialReviews);
      setTotalReviews(total);
    } catch (err) {
      captureException(err);
      setError("Failed to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [storage]);

  useEffect(() => {
    loadInitialReviews();
  }, [loadInitialReviews]);

  const loadMoreReviews = async () => {
    if (loadingMore || !totalReviews || reviews.length >= totalReviews) return;

    try {
      setLoadingMore(true);

      const { records: moreReviews } = await storage.getAllReviews(
        REVIEWS_PER_PAGE,
        reviews.length
      );

      if (moreReviews.length) {
        setReviews((prev) => [...prev, ...moreReviews]);
      }
    } catch (err) {
      captureException(err);
      setError("Failed to load more reviews. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <PageLayout>
      <SEO
        title="My Book Reviews on Den Stacks - Personal Reading Thoughts"
        description="Browse your complete history of book reviews. Reflect on what you've read and save your thoughts on your literary journey."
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
                  onClick={loadInitialReviews}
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
          <span className="text-library-brown-700 ml-2 font-medium">Loading reviews...</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-12 text-center">
          <h2 className="text-library-brown-900 mb-2 font-serif text-2xl font-bold">
            You haven't written any reviews yet.
          </h2>
          <p className="text-library-brown-600">
            When you finish a book, write a review to save it to your library.
          </p>
        </div>
      ) : (
        <>
          {/* Reviews list */}
          <div className="space-y-6">
            <h2 className="text-library-brown-900 border-library-brown-300 border-b-2 pb-3 font-serif text-xl font-bold">
              Your Reviews ({totalReviews})
            </h2>

            <div className="space-y-4">
              {reviews.map((review) => (
                <Link
                  key={review.id}
                  to={generateBookUrl(review)}
                  className="group relative block overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  {/* Book spine effect */}
                  {/* TODO: show book cover */}
                  <BookSpine fallbackColor="burgundy" />

                  <div className="p-6 pl-8 transition-transform duration-300 ease-out group-hover:translate-x-3">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-library-brown-900 group-hover:text-library-burgundy-700 font-serif text-lg font-bold transition-colors">
                            {review.title}
                          </h3>
                          <p className="text-library-brown-600 mt-1 text-sm italic">
                            by {formatAuthors(review.authors)}
                          </p>
                        </div>
                        <div className="ml-4 flex-shrink-0">
                          <p className="text-library-brown-400 text-right text-xs whitespace-nowrap">
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>

                      {review.rating && (
                        <div className="flex items-center space-x-2">
                          <span className="text-library-brown-700 text-sm font-medium">
                            Rating:
                          </span>
                          <div className="flex space-x-0.5">
                            {[...Array(10)].map((_, i) => (
                              <span
                                key={i}
                                className={`text-lg ${
                                  i < (review.rating || 0)
                                    ? "text-library-burgundy-500"
                                    : "text-library-cream-300"
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-library-burgundy-700 ml-1 text-sm font-semibold">
                            {review.rating}/10
                          </span>
                        </div>
                      )}

                      <p className="text-library-brown-800 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                        {review.review}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Load more button */}
            {totalReviews && reviews.length < totalReviews && (
              <div className="flex justify-center pt-6">
                <button
                  onClick={loadMoreReviews}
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
          </div>
        </>
      )}
    </PageLayout>
  );
};
