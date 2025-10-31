import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { type BookRecord, type ReviewRecord, type ListRecord } from "../../services/database";
import { useFlag } from "../../hooks/useFlag";
import { loadBookData } from "./loader";
import { handleSubmitReview } from "./handler-review-submit";
import { handleDeleteReview } from "./handler-review-delete";
import { handleToggleRead } from "./handler-toggle-read";
import { handleToggleReadLater } from "./handler-toggle-read-later";
import { useStorage } from "../../contexts/StorageContext";
import { captureException } from "../../utils/sentry";
import { BookDetailsView } from "./BookDetailsView";
import { ReadLaterReasonModal } from "../../components/ReadLaterReasonModal";

export const BookDetailsPage: React.FC = () => {
  // New URL params
  const { isbn, customSource } = useParams<{
    isbn?: string;
    customSource?: string;
  }>();
  const [bookRecord, setBookRecord] = useState<BookRecord | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [hoveredRating, setHoveredRating] = useState<number | undefined>(undefined);
  const [recentReadAction, setRecentReadAction] = useState<"read" | "unread" | null>(null);
  const [recentLaterAction, setRecentLaterAction] = useState<"added" | "removed" | null>(null);
  const [showNotFound, setShowNotFound] = useState(false);
  const [showReadLaterModal, setShowReadLaterModal] = useState(false);
  const [lists, setLists] = useState<ListRecord[]>([]);
  const [showListPicker, setShowListPicker] = useState(false);
  const navigate = useNavigate();
  const { storage } = useStorage();
  const { addFlag } = useFlag();

  // impossible but possible from "react-router-dom" TS perspective
  if (!isbn && !customSource) {
    throw new Error("Both ISBN and custom source are empty");
  }

  const loadData = useCallback(() => {
    return loadBookData(
      storage,
      { isbn, customSource, navigate },
      { setLoading, setError, setShowNotFound, setBookRecord, setReviews }
    )();
  }, [isbn, customSource, navigate, storage]);

  useEffect(() => {
    loadData().catch(captureException);
  }, [loadData]);

  useEffect(() => {
    storage.getLists().then(setLists).catch(captureException);
  }, [storage]);

  const onSubmitReview = handleSubmitReview(
    storage,
    { bookRecord, reviewText, rating, navigate },
    { setSubmitting, setError, addFlag }
  );

  const onDeleteReview = handleDeleteReview(storage, {
    addFlag,
    onSuccess: loadData,
  });

  const onToggleRead = handleToggleRead(storage, {
    setBookRecord,
    setRecentReadAction,
    addFlag,
    navigate,
  });

  const onToggleReadLater = handleToggleReadLater(storage, {
    setBookRecord,
    setRecentLaterAction,
    addFlag,
    navigate,
  });

  // Handler to open modal when adding to Read Later
  const onAddToReadLater = () => {
    setShowReadLaterModal(true);
  };

  // Handler when modal saves
  const onReadLaterModalSave = (reason: string) => {
    setShowReadLaterModal(false);
    if (bookRecord) {
      onToggleReadLater(bookRecord, recentLaterAction, reason);
    }
  };

  // Handler when modal cancels
  const onReadLaterModalCancel = () => {
    setShowReadLaterModal(false);
  };

  return (
    <>
      <ReadLaterReasonModal
        isOpen={showReadLaterModal}
        onSave={onReadLaterModalSave}
        onCancel={onReadLaterModalCancel}
      />
      <BookDetailsView
        bookRecord={bookRecord}
        reviews={reviews}
        isLoading={loading}
        isMigrating={false}
        isSavingReview={submitting}
        error={error}
        reviewText={reviewText}
        rating={rating}
        hoveredRating={hoveredRating}
        recentReadAction={recentReadAction}
        recentLaterAction={recentLaterAction}
        showNotFound={showNotFound}
        lists={lists}
        showListPicker={showListPicker}
        onSubmitReview={onSubmitReview}
        onDeleteReview={onDeleteReview}
        onToggleRead={onToggleRead}
        onToggleReadLater={onToggleReadLater}
        onAddToReadLater={onAddToReadLater}
        onOpenListPicker={() => setShowListPicker(true)}
        onCloseListPicker={() => setShowListPicker(false)}
        onUpdateLists={async (listIds) => {
          if (!bookRecord) return;
          await storage.setBookLists(bookRecord, listIds);
          setBookRecord({ ...bookRecord, lists: listIds });
        }}
        onReviewTextChange={setReviewText}
        onRatingChange={setRating}
        onHoveredRatingChange={setHoveredRating}
      />
    </>
  );
};
