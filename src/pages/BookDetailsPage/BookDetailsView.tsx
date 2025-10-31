import React from "react";
import { CheckCircleIcon, TagIcon, TrashIcon } from "@heroicons/react/20/solid";

import { formatAuthors, formatDate } from "../../utils/format";
import { NotFound } from "../../components/NotFound";
import {
  DEFAULT_LIST_ID,
  type BookRecord,
  type ListRecord,
  type ReviewRecord,
} from "../../services/database";
import { ListPickerModal } from "./ListPickerModal";
import { BackToPage } from "../../components/BackToPage";
import { SEO } from "../../components/SEO";
import { H1 } from "../../components/Typography";
import { PageLayout } from "../../components/PageLayout";

export interface BookDetailsViewProps {
  // Data
  bookRecord: BookRecord | null;
  reviews: ReviewRecord[] | null;
  isLoading: boolean;
  isMigrating: boolean;
  isSavingReview: boolean;
  error: string | null;
  reviewText: string;
  rating: number | undefined;
  hoveredRating: number | undefined;
  recentReadAction: "read" | "unread" | null;
  recentLaterAction: "added" | "removed" | null;
  showNotFound: boolean;

  lists: ListRecord[];
  showListPicker: boolean;

  // Handlers
  onSubmitReview: (e: React.FormEvent) => void;
  onDeleteReview: (review: ReviewRecord) => void;
  onToggleRead: (book: BookRecord, recentAction: "read" | "unread" | null) => void;
  onToggleReadLater: (book: BookRecord, recentAction: "added" | "removed" | null) => void;
  onAddToReadLater: () => void;
  onOpenListPicker: () => void;
  onCloseListPicker: () => void;
  onUpdateLists: (listIds: string[]) => Promise<void>;
  onReviewTextChange: (text: string) => void;
  onRatingChange: (rating: number | undefined) => void;
  onHoveredRatingChange: (rating: number | undefined) => void;
}

export const BookDetailsView: React.FC<BookDetailsViewProps> = ({
  bookRecord,
  reviews,
  isLoading,
  isMigrating,
  isSavingReview,
  error,
  reviewText,
  rating,
  hoveredRating,
  recentReadAction,
  recentLaterAction,
  showNotFound,
  lists,
  showListPicker,
  onSubmitReview,
  onDeleteReview,
  onToggleRead,
  onToggleReadLater,
  onAddToReadLater,
  onOpenListPicker,
  onCloseListPicker,
  onUpdateLists,
  onReviewTextChange,
  onRatingChange,
  onHoveredRatingChange,
}) => {
  if (isMigrating || isLoading) {
    return (
      <PageLayout>
        <div className="flex h-[60vh] flex-col items-center justify-center">
          <div className="border-library-burgundy-600 h-12 w-12 animate-spin rounded-full border-b-2"></div>
          <p className="text-library-brown-600 mt-4">
            {isMigrating ? "Updating book link..." : "Loading book details..."}
          </p>
        </div>
      </PageLayout>
    );
  }

  if (!bookRecord || !reviews || showNotFound) {
    return (
      <PageLayout>
        <NotFound title="Book Not Found" message="No book information available." />
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <SEO
        title={`${bookRecord.title} by ${formatAuthors(bookRecord.authors)}`}
        description={`Read summary and details for ${bookRecord.title}. Save your review on Den Stacks.`}
      />
      <BackToPage url="/" pageTitle="My books" />

      {error && (
        <div className="mb-6 rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        {/* Book details header */}
        <div className="border-b border-gray-200 px-6 py-8">
          <div className="flex items-start space-x-6">
            <div className="flex-1">
              <div className="mb-2 flex items-center space-x-3">
                <H1>{bookRecord.title}</H1>
                {bookRecord.lists?.includes(DEFAULT_LIST_ID) && (
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-green-800">
                    Read ✓
                  </span>
                )}
              </div>
              <p className="mb-4 text-xl text-gray-600">by {formatAuthors(bookRecord.authors)}</p>

              <div className="mb-6 flex flex-col sm:flex-row sm:gap-8">
                {bookRecord.cover && (
                  <div className="mb-6 flex-shrink-0 sm:mb-0">
                    <img
                      src={bookRecord.cover}
                      alt={`Cover of ${bookRecord.title}`}
                      className="max-h-96 max-w-xs rounded-lg object-contain shadow-md"
                    />
                  </div>
                )}

                {bookRecord.summary && (
                  <div className="prose prose-blue flex-1">
                    <div className="border-l-4 border-gray-200 py-1 pl-4 whitespace-pre-wrap text-gray-700 italic">
                      {bookRecord.summary}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex space-x-4">
                {lists.length > 1 ? (
                  <>
                    <button
                      onClick={onOpenListPicker}
                      className="bg-library-burgundy-600 hover:bg-library-burgundy-700 inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:outline-none"
                    >
                      <TagIcon className="mr-2 h-5 w-5" aria-hidden="true" />
                      Lists ({bookRecord.lists?.length ?? 0}/{lists.length})
                    </button>
                    <ListPickerModal
                      isOpen={showListPicker}
                      book={bookRecord}
                      lists={lists}
                      onUpdateLists={onUpdateLists}
                      onClose={onCloseListPicker}
                    />
                  </>
                ) : (
                  <button
                    onClick={() => onToggleRead(bookRecord, recentReadAction)}
                    disabled={!!recentReadAction}
                    className={`inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium shadow-sm focus:outline-none ${
                      recentReadAction
                        ? "cursor-default border-gray-200 bg-gray-100 text-gray-500"
                        : bookRecord.lists?.includes(DEFAULT_LIST_ID)
                          ? "text-library-burgundy-600 border-library-burgundy-600 hover:bg-library-burgundy-50 bg-white"
                          : "bg-library-burgundy-600 hover:bg-library-burgundy-700 border-transparent text-white"
                    }`}
                  >
                    {recentReadAction ? (
                      <>
                        <CheckCircleIcon
                          className="text-library-burgundy-500 mr-2 h-5 w-5"
                          aria-hidden="true"
                        />
                        {recentReadAction === "read"
                          ? "Book marked as read"
                          : "Book marked as unread"}
                      </>
                    ) : bookRecord.lists?.includes(DEFAULT_LIST_ID) ? (
                      "Mark as unread"
                    ) : (
                      "Mark as read"
                    )}
                  </button>
                )}

                <button
                  onClick={() => {
                    if (bookRecord.later === 1) {
                      // Removing from Read Later - call directly
                      onToggleReadLater(bookRecord, recentLaterAction);
                    } else {
                      // Adding to Read Later - open modal
                      onAddToReadLater();
                    }
                  }}
                  disabled={!!recentLaterAction}
                  className={`inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium shadow-sm focus:outline-none ${
                    recentLaterAction
                      ? "cursor-default border-gray-200 bg-gray-100 text-gray-500"
                      : bookRecord.later === 1
                        ? "text-library-brown-600 border-library-brown-600 hover:bg-library-brown-50 bg-white"
                        : "bg-library-brown-600 hover:bg-library-brown-700 border-transparent text-white"
                  }`}
                >
                  {recentLaterAction ? (
                    <>
                      <CheckCircleIcon
                        className="text-library-brown-500 mr-2 h-5 w-5"
                        aria-hidden="true"
                      />
                      {recentLaterAction === "added"
                        ? "Book added to Read Later"
                        : "Book removed from Read Later"}
                    </>
                  ) : bookRecord.later === 1 ? (
                    "Remove from Read Later"
                  ) : (
                    "Add to Read Later"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Existing reviews */}
        <div className="px-6 py-6">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Your Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-gray-500">No reviews yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="group relative rounded-lg border border-gray-200 p-6"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteReview(review);
                    }}
                    className="absolute top-4 right-4 rounded-full p-2 text-gray-400 opacity-0 transition-colors group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 focus:opacity-100"
                    title="Delete review"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                  {review.rating && (
                    <div className="mb-3 flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">Rating:</span>
                      <div className="flex space-x-1">
                        {[...Array(10)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-sm ${
                              i < (review.rating || 0)
                                ? "text-library-burgundy-500"
                                : "text-library-cream-300"
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">({review.rating}/10)</span>
                    </div>
                  )}
                  <p className="mb-3 leading-relaxed whitespace-pre-wrap text-gray-800">
                    {review.review}
                  </p>

                  {review.goodreads?.privateNote && (
                    <div className="mt-4 mb-3 border-l-2 border-gray-300 pl-4">
                      <p className="font-serif text-sm text-gray-600 italic">
                        Private note from Goodreads: {review.goodreads.privateNote}
                      </p>
                    </div>
                  )}

                  <div className="text-sm text-gray-500">
                    Reviewed on {formatDate(review.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* New review form */}
        <div className="border-t border-gray-200 px-6 py-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">
            {reviews.length ? "Did you read it again? Add a new review." : "Add your review"}
          </h3>

          <form id="review-form" onSubmit={onSubmitReview} className="space-y-4">
            {/* Rating selection */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Rating (optional)
              </label>
              <div
                className="flex items-center space-x-2"
                onMouseLeave={() => onHoveredRatingChange(undefined)}
              >
                {[...Array(10)].map((_, i) => {
                  const isActive = hoveredRating ? i < hoveredRating : rating && i < rating;

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onRatingChange(i + 1)}
                      onMouseEnter={() => onHoveredRatingChange(i + 1)}
                      className={`text-xl transition-colors ${
                        isActive
                          ? "text-library-burgundy-500 hover:text-library-burgundy-600"
                          : "text-library-cream-300 hover:text-library-burgundy-300"
                      }`}
                    >
                      ★
                    </button>
                  );
                })}
                {(hoveredRating || rating) && (
                  <span className="ml-2 text-sm font-medium text-gray-600">
                    {hoveredRating || rating}/10
                  </span>
                )}
                {rating && (
                  <button
                    type="button"
                    onClick={() => onRatingChange(undefined)}
                    className="ml-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Review text */}
            <div>
              <label htmlFor="review" className="mb-2 block text-sm font-medium text-gray-700">
                Your Review *
              </label>
              <textarea
                id="review"
                value={reviewText}
                onChange={(e) => onReviewTextChange(e.target.value)}
                rows={6}
                className="focus:ring-library-burgundy-500 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-transparent focus:ring-2 focus:outline-none"
                placeholder="Share your thoughts about this book..."
                required
              />
              <p className="mt-1 text-sm text-gray-500">Minimum 1 character required</p>
            </div>

            {/* Submit button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingReview || !reviewText.trim()}
                className="bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 inline-flex items-center rounded-md border border-transparent px-6 py-3 text-base font-medium text-white shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSavingReview ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                    Saving...
                  </>
                ) : (
                  "Save Review"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageLayout>
  );
};
